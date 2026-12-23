import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { loadCapture, pageKeys, parseCapture, parseHorizonPage, sourceUrl, transactionUrl } from "../src/sample.js";

const base = "https://horizon-testnet.stellar.org/ledgers/6389159/operations";
const captureFile = new URL("../assets/third-party-source.json", import.meta.url);

test("the project sample is eight of the burner's own operations per page", () => {
  const cohort = loadCapture();
  const account = "https://horizon-testnet.stellar.org/accounts/GBQMVZEWML3D2OQMEAQHBBE7RMFA3CEGBC5UUWYFFKKM4WADS55NCULI/operations";
  assert.deepEqual(pageKeys.map((key) => cohort[key].url), [
    account + "?cursor=27501113682980865&include_failed=true&limit=8&order=asc",
    account + "?cursor=27501143747727361&include_failed=true&limit=8&order=asc",
    account + "?cursor=27501182402437121&include_failed=true&limit=8&order=asc"
  ]);
  assert.ok(pageKeys.every((key) => cohort[key].records.every(({ type }) => type === "manage_data")));
  assert.equal(cohort.initial.records[2].transaction_hash, cohort.initial.records[3].transaction_hash);
  assert.equal(cohort.older_checkpoint.records[0].id, cohort.initial.records[2].id);
  assert.equal(cohort.last_completed_checkpoint.records[0].id, cohort.initial.records[3].id);
});

test("the third-party capture and fixed URLs are exact", () => {
  assert.equal(createHash("sha256").update(readFileSync(captureFile)).digest("hex"),
    "55a18b2c0c3c31f0631af088d7d10b0b2d1350da0168450b8ba54df3772e2191");
  const cohort = loadCapture("third-party");
  assert.deepEqual(pageKeys.map((key) => cohort[key].url), [
    base + "?cursor=&include_failed=true&limit=8&order=asc",
    base + "?cursor=27441228953952257&include_failed=true&limit=8&order=asc",
    base + "?cursor=27441228953956353&include_failed=true&limit=8&order=asc"
  ]);
  assert.deepEqual(pageKeys.map((key) => cohort[key].records.length), [8, 8, 8]);
  assert.deepEqual(cohort.initial.records.slice(0, 4).map(({ id }) => id), [
    "27441228953948161", "27441228953952257", "27441228953956353", "27441228953956354"
  ]);
  const [older, current] = [cohort.older_checkpoint.records[0], cohort.last_completed_checkpoint.records[0]];
  assert.notEqual(older.id, current.id);
  assert.equal(older.transaction_hash, current.transaction_hash);
  assert.equal(transactionUrl(older.transaction_hash),
    "https://horizon-testnet.stellar.org/transactions/9b71041103dca5b0d66144dd6f501a23dd8aeac865f37a904e78dcbe1b2942b5");
  assert.throws(() => transactionUrl("../other"), /invalid transaction hash/);
});

test("parses a Horizon envelope without coercion, sorting or upstream URLs", () => {
  const records = loadCapture("third-party").older_checkpoint.records;
  assert.deepEqual(parseHorizonPage("older_checkpoint", {
    _embedded: { records }, _links: { self: { href: "https://example.test/not-used" } }
  }, "third-party"), { url: sourceUrl("older_checkpoint", "third-party"), records });
  for (const changed of [
    { ...records[0], id: 27441228953956353 }, { ...records[0], paging_token: 1 },
    { ...records[0], transaction_hash: "bad" }, { ...records[0], type: " " }
  ]) {
    assert.throws(() => parseHorizonPage("older_checkpoint", {
      _embedded: { records: [changed, ...records.slice(1)] }
    }), /invalid operation record/);
  }
  assert.throws(() => parseHorizonPage("initial", { _embedded: { records: [] } }), /expected eight/);
  assert.throws(() => parseHorizonPage("initial", { records }), /expected object/);
  assert.throws(() => parseCapture({}), /invalid capture keys/);
  assert.throws(() => parseCapture({
    note: "source", ...loadCapture(), initial: { url: "https://example.test/", records }
  }), /capture source URL mismatch/);
});
