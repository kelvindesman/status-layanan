// Yuki Tera fork: the status page must not call api.github.com from the visitor's browser.
// Unauthenticated GitHub API calls are capped at 60 per hour per IP and one page load used 8,
// so a shop on one shared IP saw "rate limit exceeded" after ~7 loads.
// Instead, the "Static Feed" workflow (.github/workflows/static-feed.yml) writes
// api/static/feed.json every 5 minutes and on every issue event, and this module serves the
// same calls the components make (issues.listForRepo, issues.get, issues.listComments,
// repos.listCommits) from that file on raw.githubusercontent.com, which has no such limit.
import config from "../data/config.json";

let { userContentBaseUrl } = config["status-website"] || {};
if (!userContentBaseUrl) userContentBaseUrl = "https://raw.githubusercontent.com";

const feedUrl = () =>
  `${userContentBaseUrl}/${config.owner}/${config.repo}/master/api/static/feed.json`;

let feedPromise;
export const loadFeed = () => {
  if (!feedPromise) {
    feedPromise = fetch(feedUrl(), { cache: "no-cache" }).then((res) => {
      if (!res.ok) throw new Error(`Status feed unavailable (${res.status})`);
      return res.json();
    });
    // A failed fetch should be retried on the next call, not cached forever.
    feedPromise.catch(() => {
      feedPromise = undefined;
    });
  }
  return feedPromise;
};

const hasLabels = (issue, labels) => {
  const wanted = String(labels || "")
    .split(",")
    .map((l) => l.trim())
    .filter(Boolean);
  const names = (issue.labels || []).map((l) => (typeof l === "string" ? l : l.name));
  return wanted.every((l) => names.includes(l));
};

const byCreatedDesc = (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime();

export const createOctokit = () => ({
  issues: {
    listForRepo: async ({ state, labels, direction }) => {
      const feed = await loadFeed();
      const data = (feed.issues || [])
        .filter((i) => !state || state === "all" || i.state === state)
        .filter((i) => hasLabels(i, labels))
        .sort(byCreatedDesc);
      if (direction === "asc") data.reverse();
      return { data };
    },
    get: async ({ issue_number }) => {
      const feed = await loadFeed();
      const issue = (feed.issues || []).find((i) => String(i.number) === String(issue_number));
      if (!issue) throw new Error("Not Found");
      return { data: { ...issue } };
    },
    listComments: async ({ issue_number }) => {
      const feed = await loadFeed();
      return { data: [...((feed.comments || {})[String(issue_number)] || [])] };
    },
  },
  repos: {
    listCommits: async ({ path, per_page }) => {
      const feed = await loadFeed();
      const slug = String(path || "")
        .replace(/^history\//, "")
        .replace(/\.yml$/, "");
      const commits = (feed.commits || {})[slug] || [];
      return { data: commits.slice(0, per_page || commits.length) };
    },
  },
});

export const handleError = (error) => {
  console.log(error && error.message);
  window.location.href = config.path + "/error";
};

// The upstream page cached API responses in localStorage for 2 minutes to save rate limit.
// The feed has no rate limit, so always read it fresh.
export const cachedResponse = async (_key, fn) => fn();
