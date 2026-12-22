import assert from "node:assert/strict";
import { test } from "node:test";
import { loadCapture, type Cohort } from "../src/sample.js";
import { renderPage } from "../src/view.js";

const cohort = loadCapture();

test("before and comparison label provenance and keep every row", () => {
  const before = renderPage({ mode: "captured", cohort }, false);
  assert.match(before, /Captured Testnet responses/);
  assert.match(before, /Simulated reader stopped after row 3/);
  assert.match(before, /<form method="get" action="\/#comparison">/);
  assert.match(before, /type="submit">Resume both<\/button>/);
  assert.match(before, /27441228953952257/);
  assert.match(before, /27441228953956353/);
  assert.equal((before.match(/<tr data-operation=/g) ?? []).length, 8);
  assert.doesNotMatch(before, /id="comparison"/);

  const after = renderPage({ mode: "captured", cohort }, true);
  assert.match(after, /<section id="comparison" tabindex="-1"/);
  assert.match(after, /Repeated · row 3/);
  assert.match(after, /Starts at row 4/);
  assert.match(after, /27441228953956354/);
  assert.match(after, /source=live#comparison/);
  assert.equal((after.match(/<tr data-operation=/g) ?? []).length, 24);
  assert.doesNotMatch(after, /<script\b/);
  assert.ok(after.includes(cohort.older_checkpoint.url.replaceAll("&", "&amp;")));
  assert.ok(after.includes(cohort.last_completed_checkpoint.url.replaceAll("&", "&amp;")));
});

test("live and fallback are distinct, and visible source text is escaped", () => {
  const specimen: Cohort = {
    ...cohort,
    initial: { ...cohort.initial, records: [
      { ...cohort.initial.records[0], type: '<em>"sample"&</em>' },
      ...cohort.initial.records.slice(1)
    ] }
  };
  const live = renderPage({ mode: "live", cohort: specimen }, true);
  assert.match(live, /Live Testnet responses/);
  assert.doesNotMatch(live, /Captured Testnet responses/);
  assert.match(live, /&lt;em&gt;&quot;sample&quot;&amp;&lt;\/em&gt;/);
  assert.doesNotMatch(live, /<em>/);
  for (const fallbackReason of ["unavailable", "sample-mismatch"] as const) {
    const captured = renderPage({ mode: "captured", cohort, fallbackReason }, true);
    assert.match(captured, /Captured Testnet responses/);
    assert.match(captured, /id="fallback-reason"/);
    assert.doesNotMatch(captured, /Live Testnet responses/);
  }
});
