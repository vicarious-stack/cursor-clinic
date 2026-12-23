// Re-checks the project's own Testnet evidence against public Horizon. Needs no wallet or key.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadCapture, pageKeys, projectAccount } from "../dist/src/sample.js";
import { loadReplaySource } from "../dist/src/source.js";

const horizon = "https://horizon-testnet.stellar.org";
const proof = JSON.parse(readFileSync(new URL("../docs/gates/testnet-proof.json", import.meta.url), "utf8"));

async function get(path) {
  const response = await fetch(horizon + path, { signal: AbortSignal.timeout(15_000) });
  assert.equal(response.status, 200, "Horizon returned " + response.status + " for " + path +
    ". Testnet is reset from time to time, which removes old records.");
  return response.json();
}

assert.equal(proof.account, projectAccount);
const proven = new Map();
for (const expected of proof.transactions) {
  const tx = await get("/transactions/" + expected.hash);
  assert.equal(tx.successful, true);
  assert.equal(tx.source_account, projectAccount, "not signed by the project burner: " + expected.hash);
  assert.equal(tx.ledger, expected.ledger);
  const page = await get("/transactions/" + expected.hash + "/operations?limit=100");
  const operations = page._embedded.records.map(({ id, type, name }) => ({ id, type, name }));
  assert.deepEqual(operations, expected.operations);
  for (const { id } of operations) proven.set(id, expected.hash);
  console.log("OK  " + expected.hash + "  ledger " + tx.ledger + "  " + operations.length + " operation(s)");
}

const sample = loadCapture("project");
for (const key of pageKeys) {
  for (const { id, transaction_hash } of sample[key].records) assert.equal(proven.get(id), transaction_hash);
}
const live = await loadReplaySource("live");
assert.equal(live.mode, "live", "live pages did not match the committed sample: " + live.fallbackReason);
console.log("OK  the three pages the app reads match the committed sample, signed by " + projectAccount);
