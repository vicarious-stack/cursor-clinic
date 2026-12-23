import assert from "node:assert/strict";
import { test } from "node:test";
import { deriveReplay } from "../src/replay.js";
import { loadCapture, type Cohort } from "../src/sample.js";

test("the one repeated handled operation is row three and all rows survive", () => {
  const cohort = loadCapture("third-party");
  const view = deriveReplay(cohort);
  assert.equal(view.stopAfter, 3);
  assert.equal(view.older.cursor, "27441228953952257");
  assert.equal(view.lastCompleted.cursor, "27441228953956353");
  assert.equal(view.older.firstId, "27441228953956353");
  assert.equal(view.lastCompleted.firstId, "27441228953956354");
  assert.equal(view.older.rows[0].initialRow, 3);
  assert.equal(view.lastCompleted.rows[0].initialRow, 4);
  assert.equal(view.older.rows[0].first, true);
  assert.equal(view.lastCompleted.rows[0].first, true);
  assert.equal(view.older.rows[1].first, false);
  assert.deepEqual(view.older.rows.filter(({ repeated }) => repeated).map(({ operation }) => operation.id),
    ["27441228953956353"]);
  assert.equal(view.lastCompleted.rows.some(({ repeated }) => repeated), false);
  assert.deepEqual(view.older.rows.map(({ operation }) => operation), cohort.older_checkpoint.records);
  assert.deepEqual(view.lastCompleted.rows.map(({ operation }) => operation), cohort.last_completed_checkpoint.records);
  assert.equal(view.older.rows[0].operation.transaction_hash,
    view.lastCompleted.rows[0].operation.transaction_hash);
});

test("the project sample repeats exactly the third record after an older save", () => {
  const view = deriveReplay(loadCapture());
  assert.deepEqual(view.older.rows.filter(({ repeated }) => repeated).map(({ operation }) => operation.id),
    ["27501182402437121"]);
  assert.equal(view.lastCompleted.firstId, "27501182402437122");
  assert.equal(view.lastCompleted.rows.some(({ repeated }) => repeated), false);
});

test("classification uses exact IDs, not coerced numbers, cursors, hashes or branch overlap", () => {
  const c = loadCapture("third-party");
  const handled = { ...c.initial.records[2], id: "9007199254740992", paging_token: "123" };
  const other = { ...handled, id: "9007199254740993", paging_token: "124" };
  const synthetic: Cohort = {
    ...c,
    initial: { ...c.initial, records: [...c.initial.records.slice(0, 2), handled, other, ...c.initial.records.slice(4)] },
    older_checkpoint: { ...c.older_checkpoint, records: [other, handled, ...c.older_checkpoint.records.slice(2)] },
    last_completed_checkpoint: { ...c.last_completed_checkpoint, records: [other, ...c.last_completed_checkpoint.records.slice(1)] }
  };
  const view = deriveReplay(synthetic);
  assert.equal(view.lastCompleted.cursor, "123");
  assert.equal(view.older.firstId, other.id);
  assert.equal(view.older.rows[0].repeated, false);
  assert.equal(view.older.rows[1].repeated, true);
  assert.equal(view.lastCompleted.rows[0].repeated, false);
});
