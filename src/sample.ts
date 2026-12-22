import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

export type Operation = Readonly<{ id: string; paging_token: string; type: string; transaction_hash: string }>;
export type PageKey = "initial" | "older_checkpoint" | "last_completed_checkpoint";
export type Page = Readonly<{ url: string; records: readonly Operation[] }>;
export type Cohort = Readonly<Record<PageKey, Page>>;
export const pageKeys: readonly PageKey[] = Object.freeze(["initial", "older_checkpoint", "last_completed_checkpoint"]);

const origin = "https://horizon-testnet.stellar.org";
const ledger = origin + "/ledgers/6389159/operations";
const query = "&include_failed=true&limit=8&order=asc";
const urls = Object.freeze({
  initial: ledger + "?cursor=" + query,
  older_checkpoint: ledger + "?cursor=27441228953952257" + query,
  last_completed_checkpoint: ledger + "?cursor=27441228953956353" + query
});
const captureHash = "55a18b2c0c3c31f0631af088d7d10b0b2d1350da0168450b8ba54df3772e2191";
const decimal = /^[0-9]+$/;
const hex = /^[a-f0-9]{64}$/;

export function sourceUrl(key: PageKey): string {
  return urls[key];
}

export function transactionUrl(hash: string): string {
  if (!hex.test(hash)) throw new Error("invalid transaction hash");
  return origin + "/transactions/" + hash;
}

function object(value: unknown): Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("expected object");
  }
  return value as Record<string, unknown>;
}

function parseRecords(value: unknown): Operation[] {
  if (!Array.isArray(value) || value.length !== 8) throw new Error("expected eight operations");
  return value.map((row: unknown) => {
    const { id, paging_token, type, transaction_hash } = object(row);
    if (typeof id !== "string" || !decimal.test(id) ||
        typeof paging_token !== "string" || !decimal.test(paging_token) ||
        typeof type !== "string" || !type.trim() ||
        typeof transaction_hash !== "string" || !hex.test(transaction_hash)) {
      throw new Error("invalid operation record");
    }
    return { id, paging_token, type, transaction_hash };
  });
}

export function parseHorizonPage(key: PageKey, payload: unknown): Page {
  return { url: sourceUrl(key), records: parseRecords(object(object(payload)._embedded).records) };
}

export function parseCapture(value: unknown): Cohort {
  const body = object(value);
  if (Object.keys(body).length !== 4 || typeof body.note !== "string" || !body.note.trim() ||
      !pageKeys.every((key) => Object.hasOwn(body, key))) {
    throw new Error("invalid capture keys");
  }
  const capturePage = (key: PageKey): Page => {
    const page = object(body[key]);
    if (page.url !== sourceUrl(key)) throw new Error("capture source URL mismatch");
    return { url: sourceUrl(key), records: parseRecords(page.records) };
  };
  return {
    initial: capturePage("initial"),
    older_checkpoint: capturePage("older_checkpoint"),
    last_completed_checkpoint: capturePage("last_completed_checkpoint")
  };
}

export function loadCapture(): Cohort {
  const bytes = readFileSync(new URL("../assets/cursor-clinic-source.json", import.meta.url));
  if (createHash("sha256").update(bytes).digest("hex") !== captureHash) {
    throw new Error("capture integrity mismatch");
  }
  return parseCapture(JSON.parse(bytes.toString("utf8")));
}
