import assert from "node:assert/strict";
import { once } from "node:events";
import { Agent, get } from "node:http";
import { createClinicServer } from "../dist/src/server.js";

const server = createClinicServer();
const ready = once(server, "listening");
server.listen(0, "127.0.0.1");
await ready;
const address = server.address();
assert.ok(address && typeof address === "object");
const directAgent = new Agent({ keepAlive: false, proxyEnv: {} });

function page(path) {
  return new Promise((resolve, reject) => {
    const request = get({ hostname: "127.0.0.1", port: address.port, path, agent: directAgent }, (response) => {
      let html = "";
      response.setEncoding("utf8");
      response.on("data", (chunk) => { html += chunk; });
      response.on("error", reject);
      response.on("end", () => resolve({ status: response.statusCode, html }));
    });
    request.setTimeout(14_000, () => request.destroy(new Error("proof request timeout")));
    request.on("error", reject);
  });
}

try {
  const before = await page("/?view=replay");
  assert.equal(before.status, 200);
  assert.match(before.html, /Captured Testnet responses/);
  const action = /href="([^"]+)">Try live Testnet<\/a>/.exec(before.html);
  assert.ok(action);
  const path = action[1].replaceAll("&amp;", "&").split("#", 1)[0];
  assert.equal(path, "/?view=replay&source=live");
  const start = performance.now();
  const after = await page(path);
  const elapsed = Math.round(performance.now() - start);
  assert.equal(after.status, 200);
  assert.equal((after.html.match(/<tr data-operation=/g) ?? []).length, 24);
  assert.match(after.html, /27441228953956353/);
  assert.match(after.html, /27441228953956354/);
  const isLive = after.html.includes("Live Testnet responses");
  const isCaptured = after.html.includes("Captured Testnet responses");
  assert.notEqual(isLive, isCaptured);
  if (isLive) {
    assert.doesNotMatch(after.html, /id="fallback-reason"/);
    console.log("LIVE: all three verified public Testnet responses matched the fixed sample (" + elapsed + " ms).");
  } else {
    const reason = /id="fallback-reason">([^<]+)<\/p>/.exec(after.html);
    assert.ok(reason);
    console.log("CAPTURE FALLBACK: " + reason[1] + " (" + elapsed + " ms); live proof not verified.");
  }
  console.log("PASS live-attempt receipt");
} finally {
  directAgent.destroy();
  await new Promise((resolve) => server.close(resolve));
}
