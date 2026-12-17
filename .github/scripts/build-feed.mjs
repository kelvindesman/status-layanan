// Builds api/static/feed.json: every issue the status page shows (labels "status" and
// "maintenance"), their comments, and the recent commits per monitored site used by the
// response-time graph. The status page reads this file from raw.githubusercontent.com instead
// of calling api.github.com from the visitor's browser (60 calls/hour/IP limit).
// Runs in GitHub Actions with GITHUB_TOKEN; no dependencies (Node 20 fetch).
import { readFile, writeFile, mkdir } from "node:fs/promises";

const [owner, repo] = (process.env.GITHUB_REPOSITORY || "").split("/");
const token = process.env.GH_TOKEN;
if (!owner || !repo || !token) throw new Error("GITHUB_REPOSITORY and GH_TOKEN are required");

const OUT = "api/static/feed.json";
const MAX_ISSUES_PER_LABEL = 300;
const COMMITS_PER_SITE = 28;

const gh = async (path) => {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      authorization: `Bearer ${token}`,
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
      "user-agent": `${owner}-${repo}-static-feed`,
    },
  });
  if (!res.ok) throw new Error(`GET ${path} -> ${res.status} ${await res.text()}`);
  return res.json();
};

const listIssues = async (label) => {
  const out = [];
  for (let page = 1; out.length < MAX_ISSUES_PER_LABEL; page++) {
    const batch = await gh(
      `/repos/${owner}/${repo}/issues?state=all&labels=${encodeURIComponent(label)}&sort=created&direction=desc&per_page=100&page=${page}`
    );
    out.push(...batch.filter((i) => !i.pull_request));
    if (batch.length < 100) break;
  }
  return out;
};

const pickIssue = (i) => ({
  number: i.number,
  title: i.title,
  state: i.state,
  labels: (i.labels || []).map((l) => ({ name: typeof l === "string" ? l : l.name })),
  created_at: i.created_at,
  updated_at: i.updated_at,
  closed_at: i.closed_at,
  comments: i.comments,
  body: i.body || "",
  html_url: i.html_url,
});

const pickComment = (c) => ({
  id: c.id,
  body: c.body || "",
  created_at: c.created_at,
  updated_at: c.updated_at,
  html_url: c.html_url,
  user: { login: c.user?.login, html_url: c.user?.html_url },
});

const pickCommit = (c) => ({
  sha: c.sha,
  commit: { message: c.commit.message, committer: { date: c.commit.committer.date } },
});

let previous = { issues: [], comments: {} };
try {
  previous = JSON.parse(await readFile(OUT, "utf8"));
} catch {}
const prevUpdated = new Map((previous.issues || []).map((i) => [i.number, i.updated_at]));

const byNumber = new Map();
for (const label of ["status", "maintenance"]) {
  for (const issue of await listIssues(label)) byNumber.set(issue.number, pickIssue(issue));
}
const issues = [...byNumber.values()].sort(
  (a, b) => new Date(b.created_at) - new Date(a.created_at)
);

// Comments: reuse the previous copy when the issue has not changed since, to stay well under
// the GITHUB_TOKEN rate limit as incident history grows.
const comments = {};
for (const issue of issues) {
  if (!issue.comments) continue;
  const key = String(issue.number);
  if (prevUpdated.get(issue.number) === issue.updated_at && previous.comments?.[key]) {
    comments[key] = previous.comments[key];
    continue;
  }
  const all = [];
  for (let page = 1; ; page++) {
    const batch = await gh(
      `/repos/${owner}/${repo}/issues/${issue.number}/comments?per_page=100&page=${page}`
    );
    all.push(...batch.map(pickComment));
    if (batch.length < 100) break;
  }
  comments[key] = all;
}

const summary = JSON.parse(await readFile("history/summary.json", "utf8"));
const commits = {};
for (const site of summary) {
  commits[site.slug] = (
    await gh(
      `/repos/${owner}/${repo}/commits?path=${encodeURIComponent(`history/${site.slug}.yml`)}&per_page=${COMMITS_PER_SITE}`
    )
  ).map(pickCommit);
}

// No timestamp field: the file only changes (and is only committed) when the data changes.
const feed = { issues, comments, commits };
await mkdir("api/static", { recursive: true });
await writeFile(OUT, JSON.stringify(feed, null, 1) + "\n");
console.log(
  `feed: ${issues.length} issues, ${Object.keys(comments).length} with comments, ${Object.keys(commits).length} sites`
);
