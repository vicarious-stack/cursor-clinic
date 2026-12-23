import { loadCapture, parseHorizonPage, sourceUrl, type Cohort, type Page, type PageKey, type SampleId } from "./sample.js";

export type SourceMode = "captured" | "live";
export type SourceResult = { sample: SampleId; cohort: Cohort } &
  ({ mode: "captured"; fallbackReason?: "unavailable" | "sample-mismatch" } | { mode: "live" });
const ceilingMs = 12_000;
class SampleMismatch extends Error {}

async function readJson(response: Response): Promise<unknown> {
  if (!response.body) throw new Error("missing response body");
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const chunks: string[] = [];
  let size = 0;
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > 512 * 1024) throw new Error("oversized response");
      chunks.push(decoder.decode(chunk.value, { stream: true }));
    }
    chunks.push(decoder.decode());
    return JSON.parse(chunks.join(""));
  } finally {
    reader.releaseLock();
  }
}

function samePage(candidate: Page, saved: Page): boolean {
  return candidate.records.every(({ id, paging_token, type, transaction_hash }, i) => {
    const ref = saved.records[i];
    return id === ref.id && paging_token === ref.paging_token && type === ref.type &&
      transaction_hash === ref.transaction_hash;
  });
}

export async function loadReplaySource(
  mode: SourceMode, request: typeof fetch = fetch, sample: SampleId = "project"
): Promise<SourceResult> {
  const captured = loadCapture(sample);
  if (mode === "captured") return { mode, sample, cohort: captured };
  const controller = new AbortController();
  const end = performance.now() + ceilingMs;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_resolve, reject) => {
    timeout = setTimeout(() => reject(new Error("live deadline")), ceilingMs);
  });
  const page = async (key: PageKey): Promise<Page> => {
    const response = await request(sourceUrl(key, sample), {
      method: "GET", redirect: "error", credentials: "omit", cache: "no-store", signal: controller.signal
    });
    if (!response.ok) throw new Error("non-success status");
    const parsed = parseHorizonPage(key, await readJson(response), sample);
    if (performance.now() >= end) throw new Error("live deadline");
    if (!samePage(parsed, captured[key])) throw new SampleMismatch();
    return parsed;
  };
  try {
    const [initial, older_checkpoint, last_completed_checkpoint] = await Promise.race([
      Promise.all([page("initial"), page("older_checkpoint"), page("last_completed_checkpoint")]),
      deadline
    ]);
    return { mode: "live", sample, cohort: { initial, older_checkpoint, last_completed_checkpoint } };
  } catch (error) {
    return { mode: "captured", sample, cohort: captured,
      fallbackReason: error instanceof SampleMismatch ? "sample-mismatch" : "unavailable" };
  } finally {
    clearTimeout(timeout);
    controller.abort();
  }
}
