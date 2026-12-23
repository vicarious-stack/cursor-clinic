import assert from "node:assert/strict";
import { test } from "node:test";
import { loadCapture, type PageKey } from "../src/sample.js";
import { loadReplaySource } from "../src/source.js";

const specimen = loadCapture();
const keys: readonly PageKey[] = ["initial", "older_checkpoint", "last_completed_checkpoint"];
const expected = keys.map((key) => specimen[key].url);
const fakeBody = (key: PageKey) => ({ _embedded: { records: specimen[key].records } });
function keyFor(value: Parameters<typeof fetch>[0]): PageKey {
  const index = expected.indexOf(String(value));
  assert.ok(index >= 0, "request must match a fixed Horizon URL");
  return keys[index];
}

test("captured does not invoke a network implementation", async () => {
  const capture = await loadReplaySource("captured", () => {
    assert.fail("capture tried a fetch");
  });
  assert.deepEqual(capture, { mode: "captured", sample: "project", cohort: specimen });
});

test("live starts all three fixed GETs with one signal before accepting matching bodies", async () => {
  const seen: string[] = [];
  const signals = new Set<AbortSignal>();
  const fulfill: Array<() => void> = [];
  const pending = loadReplaySource("live", (value, init) => {
    assert.equal(init?.method, "GET");
    assert.equal(init?.redirect, "error");
    assert.equal(init?.credentials, "omit");
    assert.ok(init?.signal);
    seen.push(String(value));
    signals.add(init.signal);
    return new Promise((resolve) => fulfill.push(() => resolve(Response.json(fakeBody(keyFor(value))))));
  });
  assert.deepEqual(seen, expected);
  assert.equal(signals.size, 1);
  for (const release of fulfill) release();
  assert.deepEqual(await pending, { mode: "live", sample: "project", cohort: specimen });
});

test("one HTTP, network, partial or malformed failure returns only the capture", async () => {
  const failures = [
    () => new Response(null, { status: 503 }),
    () => { throw new Error("transport raw reason"); },
    () => Response.json({ _embedded: { records: [] } }),
    () => new Response("{", { status: 200 })
  ];
  for (const fail of failures) {
    const result = await loadReplaySource("live", async (value) =>
      keyFor(value) === "older_checkpoint" ? fail() : Response.json(fakeBody(keyFor(value))));
    assert.deepEqual(result, { mode: "captured", sample: "project", cohort: specimen, fallbackReason: "unavailable" });
  }
});

test("a valid mismatch does not wait on another unresolved page", async () => {
  const result = await loadReplaySource("live", async (value, init) => {
    const key = keyFor(value);
    if (key === "initial") return new Promise<Response>((_resolve, reject) =>
      init?.signal?.addEventListener("abort", () => reject(new Error("aborted")), { once: true }));
    const fake = fakeBody(key);
    const records = [...fake._embedded.records];
    records[0] = { ...records[0], type: "different_typed_operation" };
    return Response.json({ _embedded: { records } });
  });
  assert.deepEqual(result, { mode: "captured", sample: "project", cohort: specimen, fallbackReason: "sample-mismatch" });
});

test("shared 12-second ceiling includes stalled body reads and aborts the cohort", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const signals = new Set<AbortSignal>();
  let settled = false;
  const pending = loadReplaySource("live", async (_value, init) => {
    assert.ok(init?.signal);
    signals.add(init.signal);
    return new Response(new ReadableStream<Uint8Array>());
  }).then((result) => { settled = true; return result; });
  await Promise.resolve();
  t.mock.timers.tick(11_999);
  await Promise.resolve();
  assert.equal(settled, false);
  t.mock.timers.tick(1);
  assert.deepEqual(await pending, { mode: "captured", sample: "project", cohort: specimen, fallbackReason: "unavailable" });
  assert.equal(signals.size, 1);
  assert.equal([...signals][0].aborted, true);
});
