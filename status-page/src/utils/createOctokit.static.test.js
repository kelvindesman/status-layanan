// Run: cd status-page && mkdir -p src/data && echo "{\"owner\":\"o\",\"repo\":\"r\",\"path\":\"https://x\",\"status-website\":{}}" > src/data/config.json && bun test src/utils
// source: Kelvin 2026-12-17 chat — status page hit GitHub "rate limit"; page must read static feed with same semantics as octokit calls
import { expect, test } from "bun:test";
const feed = {
  issues: [
    { number: 1, state: "closed", labels: [{ name: "status" }, { name: "bos-q-aplikasi-kasir" }], created_at: "2026-12-01T00:00:00Z" },
    { number: 2, state: "open", labels: [{ name: "status" }], created_at: "2026-12-03T00:00:00Z" },
    { number: 3, state: "open", labels: [{ name: "maintenance" }], created_at: "2026-12-02T00:00:00Z" },
    { number: 4, state: "closed", labels: [{ name: "status" }], created_at: "2026-12-05T00:00:00Z" },
  ],
  comments: { "1": [{ id: 9, body: "fixed" }] },
  commits: { "bos-q-aplikasi-kasir": [{ commit: { message: "a" } }, { commit: { message: "b" } }] },
};
let calls = 0;
globalThis.fetch = async (url) => { calls++; expect(url).toBe("https://raw.githubusercontent.com/o/r/master/api/static/feed.json"); return { ok: true, json: async () => feed }; };
const { createOctokit } = await import("./createOctokit.js");
const o = createOctokit();
test("open status issues only", async () => {
  expect((await o.issues.listForRepo({ state: "open", labels: "status" })).data.map((i) => i.number)).toEqual([2]);
});
test("closed status newest first", async () => {
  expect((await o.issues.listForRepo({ state: "closed", labels: "status" })).data.map((i) => i.number)).toEqual([4, 1]);
});
test("label AND filter like GitHub (status,slug)", async () => {
  expect((await o.issues.listForRepo({ state: "closed", labels: "status,bos-q-aplikasi-kasir" })).data.map((i) => i.number)).toEqual([1]);
});
test("maintenance open", async () => {
  expect((await o.issues.listForRepo({ state: "open", labels: "maintenance" })).data.map((i) => i.number)).toEqual([3]);
});
test("get + comments + commits", async () => {
  expect((await o.issues.get({ issue_number: "1" })).data.number).toBe(1);
  expect((await o.issues.listComments({ issue_number: 1 })).data[0].body).toBe("fixed");
  expect((await o.issues.listComments({ issue_number: 2 })).data).toEqual([]);
  expect((await o.repos.listCommits({ path: "history/bos-q-aplikasi-kasir.yml", per_page: 1 })).data.length).toBe(1);
  await expect(o.issues.get({ issue_number: 99 })).rejects.toThrow("Not Found");
});
test("feed fetched once per page load", () => { expect(calls).toBe(1); });
