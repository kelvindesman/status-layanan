// E2E for the live status page. Run: node e2e/status-page.e2e.mjs (needs playwright resolvable,
// or PLAYWRIGHT=/abs/path/node_modules/playwright/index.js).
// source: Kelvin 2026-12-17 chat — "keep getting limit" (GitHub API rate limit on the status page)
// and "add language switcher english indonesia".
const { chromium } = (await import(process.env.PLAYWRIGHT || "playwright")).default ?? (await import(process.env.PLAYWRIGHT || "playwright"));
import assert from "node:assert/strict";

const URL = process.env.STATUS_URL || "https://status-layanan.yukiterasolution.com/";
const quota = async () =>
  (await (await fetch("https://api.github.com/rate_limit")).json()).resources.core.remaining;

const browser = await chromium.launch();
const ctx = await browser.newContext();
const page = await ctx.newPage();
const apiCalls = [];
const feedCalls = [];
page.on("request", (r) => {
  if (r.url().startsWith("https://api.github.com")) apiCalls.push(r.url());
  if (r.url().includes("/feed/feed.json")) feedCalls.push(r.url());
});

// 1. Ten loads (more than the ~7 that used to exhaust the 60/hour quota) make no GitHub API calls.
const before = await quota();
for (let i = 0; i < 10; i++) {
  await page.goto(`${URL}?n=${i}`, { waitUntil: "load" });
  await page.getByText("Semua layanan berjalan normal").or(page.getByText("Gangguan Aktif")).first().waitFor();
}
const after = await quota();
assert.equal(apiCalls.length, 0, `browser called api.github.com: ${apiCalls.join(", ")}`);
assert.ok(feedCalls.length >= 10, `feed fetched ${feedCalls.length} times`);
assert.equal(after, before, `unauthenticated quota moved ${before} -> ${after}`);
console.log(`ok: 10 loads, 0 api.github.com calls, ${feedCalls.length} feed reads, quota ${before} -> ${after}`);
assert.ok(await page.getByText("BosQ (Aplikasi Kasir)").isVisible());
assert.equal(await page.getByText("Terjadi kesalahan").count(), 0, "error page shown");

// source: Kelvin 2026-12-17 chat — remove nav link to yukiterasolution.com, contact line as a
// secondary CTA, footer "© <current year> PT Yuki Tera Akselerasi".
assert.equal(await page.locator('nav a[href="https://www.yukiterasolution.com"]').count(), 0, "nav link still shown");
const cta = page.getByRole("link", { name: "Hubungi tim kami" });
assert.equal(await cta.getAttribute("href"), "https://www.yukiterasolution.com/contact");
const box = await cta.boundingBox();
assert.ok(box && box.height >= 44, `CTA height ${box && box.height}`);
assert.ok(await page.getByText("Ada kendala yang tidak tampil di sini?").isVisible());
const year = String(new Date().getFullYear());
assert.equal((await page.locator("footer").innerText()).trim(), `© ${year} PT Yuki Tera Akselerasi`);
// source: Kelvin 2026-12-17 chat — "yes" to enlarging the ID | EN buttons to 44px tap targets.
for (const name of ["ID", "EN"]) {
  const b = await page.getByRole("button", { name }).boundingBox();
  assert.ok(b && b.width >= 44 && b.height >= 44, `${name} button ${b && b.width}x${b && b.height}`);
}
console.log("ok: no nav link, CTA -> /contact (>=44px), footer year, ID/EN >= 44px");
await page.screenshot({ path: process.env.SHOT_ID_HOME || "status-id.png" });

// 2. Switch to English, persists across reload, then back to Indonesian.
await page.getByRole("button", { name: "EN" }).click();
await page.waitForLoadState("load");
await page.getByText("Service Status").waitFor();
assert.ok(await page.getByText("BosQ (POS app)").isVisible(), "site name not translated");
assert.ok(await page.getByText("Live Status").isVisible());
assert.equal(await page.evaluate(() => document.documentElement.lang), "en");
assert.equal(await page.getByRole("button", { name: "EN" }).getAttribute("aria-pressed"), "true");
await page.reload({ waitUntil: "load" });
await page.getByText("Service Status").waitFor();
await page.getByText("All services are running normally").waitFor();
assert.ok(await page.getByRole("link", { name: "Contact our team" }).isVisible(), "EN CTA missing");
console.log("ok: EN applied and persisted after reload");
await page.screenshot({ path: process.env.SHOT_EN || "status-en.png" });

await page.getByRole("button", { name: "ID" }).click();
await page.waitForLoadState("load");
await page.getByText("Status Langsung").waitFor();
assert.ok(await page.getByText("BosQ (Aplikasi Kasir)").isVisible());
assert.equal(await page.evaluate(() => document.documentElement.lang), "id");
console.log("ok: back to ID");

// 3. ?lang=en link works for a fresh visitor.
const fresh = await (await browser.newContext()).newPage();
await fresh.goto(`${URL}?lang=en`, { waitUntil: "load" });
await fresh.getByText("Service Status").waitFor();
console.log("ok: ?lang=en for fresh visitor");
await fresh.screenshot({ path: process.env.SHOT_ID || "status-lang-param.png" });

await browser.close();
console.log("ALL PASS");
