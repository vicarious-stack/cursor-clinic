import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { once } from "node:events";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { isAbsolute, join, sep } from "node:path";

const root = process.env.QA_ROOT;
assert.ok(root && isAbsolute(root), "QA_ROOT must be the prepared isolated tool directory");
assert.equal(tmpdir(), join(root, "browser-tmp"), "use the isolated QA process TMPDIR");
const qa = createRequire(join(root, "package.json"));
for (const [name, version] of [
  ["playwright-core", "1.56.1"], ["@sparticuz/chromium", "141.0.0"]
]) {
  const pkg = JSON.parse(await readFile(join(root, "node_modules", name, "package.json"), "utf8"));
  assert.equal(pkg.version, version);
}
const chrome = qa("@sparticuz/chromium");
const { chromium } = qa("playwright-core");
const executablePath = await chrome.executablePath();
assert.ok(executablePath.startsWith(tmpdir() + sep), "refuse cached/shared Chromium");

const app = spawn(process.execPath, ["dist/src/start.js"], { stdio: ["ignore", "pipe", "pipe"] });
const base = "http://127.0.0.1:4173";
const readyText = "Cursor Clinic: " + base + "/";
const ready = new Promise((resolve, reject) => {
  let output = "";
  const timer = setTimeout(() => reject(new Error("local launcher did not become ready")), 5_000);
  const finish = (fn, value) => { clearTimeout(timer); fn(value); };
  app.once("error", (error) => finish(reject, error));
  app.once("exit", (status) => finish(reject, new Error("launcher exited before readiness: " + status)));
  app.stdout.on("data", (chunk) => {
    output += chunk.toString();
    if (output.includes(readyText)) finish(resolve);
  });
  app.stderr.resume();
});
const evidence = "docs/evidence/browser";
const shots = [
  { name: "cursor-clinic-before.png", width: 1280, height: 900 },
  { name: "cursor-clinic-compare.png", width: 1280, height: 900 },
  { name: "cursor-clinic-narrow.png", width: 360, height: 780 }
];
let browser;
try {
  await ready;
  browser = await chromium.launch({ executablePath, args: chrome.args });
  assert.match(browser.version(), /^141\./);
  console.log("Chromium version:", browser.version());
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  const egress = [];
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.route("**/*", (route) => {
    if (new URL(route.request().url()).origin === base) return route.continue();
    egress.push(route.request().url());
    return route.abort();
  });
  const before = await page.goto(base + "/");
  assert.equal(before.status(), 200);
  assert.equal(await page.getByRole("heading", { name: "Cursor Clinic", exact: true }).count(), 1);
  assert.equal(await page.getByText("Captured Testnet responses", { exact: true }).isVisible(), true);
  assert.equal(await page.getByText("Simulated reader stopped after row 3.", { exact: true }).isVisible(), true);
  assert.equal(await page.getByRole("table", { name: "Initial window" }).getByRole("row").count(), 9);
  assert.equal(await page.locator("dd").nth(0).innerText(), "27441228953952257");
  assert.equal(await page.locator("dd").nth(1).innerText(), "27441228953956353");
  await mkdir(evidence, { recursive: true });
  await page.screenshot({ path: join(evidence, shots[0].name) });

  const resume = page.getByRole("button", { name: "Resume both" });
  await page.keyboard.press("Tab");
  assert.equal(await resume.evaluate((el) => el === document.activeElement), true);
  assert.equal(await resume.evaluate((el) => getComputedStyle(el).outlineStyle !== "none"), true);
  await Promise.all([
    page.waitForURL(base + "/?view=replay#comparison"),
    page.keyboard.press("Enter")
  ]);
  const comparison = page.locator("#comparison");
  assert.equal(await comparison.evaluate((el) => el === document.activeElement), true);
  assert.equal(await comparison.getByRole("heading", { name: "Compare the two resumes" }).isVisible(), true);
  assert.equal(await comparison.getByText("Captured Testnet responses", { exact: true }).isVisible(), true);
  assert.match(await comparison.locator("#result-summary").innerText(), /27441228953956353.*27441228953956354/);
  const older = page.locator("#older");
  const current = page.locator("#last-completed");
  const olderRows = older.locator("tbody tr");
  const currentRows = current.locator("tbody tr");
  assert.equal(await olderRows.count(), 8);
  assert.equal(await currentRows.count(), 8);
  assert.equal(await olderRows.first().getAttribute("data-operation"), "27441228953956353");
  assert.equal(await currentRows.first().getAttribute("data-operation"), "27441228953956354");
  assert.equal(await olderRows.first().getByText("Repeated · row 3", { exact: true }).isVisible(), true);
  assert.equal(await currentRows.first().getByText("Starts at row 4", { exact: true }).isVisible(), true);
  assert.equal(await comparison.getByText(/Repeated · row/).count(), 1);
  const tx = "https://horizon-testnet.stellar.org/transactions/9b71041103dca5b0d66144dd6f501a23dd8aeac865f37a904e78dcbe1b2942b5";
  assert.equal(await olderRows.first().getByRole("link").getAttribute("href"), tx);
  assert.equal(await currentRows.first().getByRole("link").getAttribute("href"), tx);
  const ledger = "https://horizon-testnet.stellar.org/ledgers/6389159/operations?cursor=";
  const query = "&include_failed=true&limit=8&order=asc";
  for (const [label, cursor] of [
    ["Initial Horizon request", ""], ["Older-resume Horizon request", "27441228953952257"],
    ["Last-completed-resume Horizon request", "27441228953956353"]
  ]) {
    assert.equal(await comparison.getByRole("link", { name: label }).getAttribute("href"), ledger + cursor + query);
  }
  const left = await older.boundingBox();
  const right = await current.boundingBox();
  assert.ok(left && right && left.x + left.width < right.x && Math.abs(left.y - right.y) <= 1);
  await page.screenshot({ path: join(evidence, shots[1].name) });

  await page.setViewportSize({ width: 360, height: 780 });
  const upper = await older.boundingBox();
  const lower = await current.boundingBox();
  assert.ok(upper && lower && upper.y + upper.height < lower.y && Math.abs(upper.x - lower.x) <= 1);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  assert.equal(await olderRows.first().locator("code").innerText(), "27441228953956353");
  assert.equal(await currentRows.first().locator("code").innerText(), "27441228953956354");
  await page.screenshot({ path: join(evidence, shots[2].name) });
  assert.deepEqual(pageErrors, []);
  assert.deepEqual(egress, []);
  const files = [];
  for (const { name, width, height } of shots) {
    const bytes = await readFile(join(evidence, name));
    assert.ok(bytes.length > 32, "screenshot must not be empty");
    assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    assert.equal(bytes.subarray(12, 16).toString("ascii"), "IHDR");
    assert.equal(bytes.readUInt32BE(16), width);
    assert.equal(bytes.readUInt32BE(20), height);
    files.push({ name, width, height, sha256: createHash("sha256").update(bytes).digest("hex") });
  }
  await writeFile(join(evidence, "receipt.json"), JSON.stringify({
    chromium: browser.version(),
    source: "Captured Testnet responses",
    result: "27441228953956353 repeated; 27441228953956354 first after the last-completed save",
    files
  }, null, 2) + "\n");
  console.log("PASS browser");
} finally {
  try { await browser?.close(); } finally {
    if (app.exitCode === null && app.signalCode === null && app.pid) {
      const exited = once(app, "exit");
      app.kill();
      await exited;
    }
  }
}
