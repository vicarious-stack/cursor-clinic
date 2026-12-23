// Drives the built app in a real browser. Uses installed Chrome or Edge, or Playwright's Chromium.
// `node scripts/check-browser.mjs --capture` also refreshes the screenshots in docs/evidence/browser.
import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createClinicServer } from "../dist/src/server.js";

async function launch() {
  for (const channel of ["chrome", "msedge", undefined]) {
    try { return await chromium.launch({ channel }); } catch { /* try the next browser */ }
  }
  throw new Error("No browser found. Install Chrome, or run: npx playwright-core install chromium");
}

const capture = process.argv.includes("--capture");
const evidence = fileURLToPath(new URL("../docs/evidence/browser/", import.meta.url));
const shot = async (page, name) => {
  if (!capture) return;
  await mkdir(evidence, { recursive: true });
  await page.screenshot({ path: evidence + name });
};

const server = createClinicServer({ request: async () => new Response(null, { status: 503 }) });
server.listen(0, "127.0.0.1");
await once(server, "listening");
const base = "http://127.0.0.1:" + server.address().port;
let browser;
try {
  browser = await launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error" && !/favicon|404/.test(message.text())) errors.push(message.text()); });

  await page.goto(base + "/");
  assert.equal(await page.getByRole("table", { name: "Initial window" }).getByRole("row").count(), 9);
  await shot(page, "cursor-clinic-before.png");
  await page.keyboard.press("Tab");
  await page.getByRole("button", { name: "Resume both" }).press("Enter");
  await page.waitForURL(base + "/?view=replay#comparison");
  const older = page.locator("#older tbody tr");
  const current = page.locator("#last-completed tbody tr");
  assert.equal(await older.count(), 8);
  assert.equal(await current.count(), 8);
  assert.equal(await older.first().getAttribute("data-operation"), "27501182402437121");
  assert.equal(await current.first().getAttribute("data-operation"), "27501182402437122");
  assert.equal(await older.first().getByText("Repeated · row 3", { exact: true }).isVisible(), true);
  await shot(page, "cursor-clinic-compare.png");

  await page.getByRole("link", { name: "Try live Testnet" }).click();
  await page.locator("#fallback-reason").waitFor();

  await page.goto(base + "/");
  await page.getByRole("link", { name: "View the third-party ledger sample" }).click();
  await page.getByRole("button", { name: "Resume both" }).click();
  assert.equal(await older.first().getAttribute("data-operation"), "27441228953956353");
  assert.equal(await page.getByText("Third-party sample.", { exact: true }).isVisible(), true);

  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto(base + "/?view=replay");
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await shot(page, "cursor-clinic-narrow.png");
  assert.deepEqual(errors, []);
  console.log("PASS browser check (" + browser.version() + ")");
} finally {
  await browser?.close();
  server.closeAllConnections();
  server.close();
}
