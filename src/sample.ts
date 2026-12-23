import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

export type Operation = Readonly<{ id: string; paging_token: string; type: string; transaction_hash: string }>;
export type PageKey = "initial" | "older_checkpoint" | "last_completed_checkpoint";
export type Page = Readonly<{ url: string; records: readonly Operation[] }>;
export type Cohort = Readonly<Record<PageKey, Page>>;
export const pageKeys: readonly PageKey[] = Object.freeze(["initial", "older_checkpoint", "last_completed_checkpoint"]);

const origin = "https://horizon-testnet.stellar.org";
const decimal = /^[0-9]+$/;
const hex = /^[a-f0-9]{64}$/;

export type SampleId = "project" | "third-party";

/** Testnet burner account that signed every operation in the project sample. */
export const projectAccount = "GBQMVZEWML3D2OQMEAQHBBE7RMFA3CEGBC5UUWYFFKKM4WADS55NCULI";

function urlSet(path: string, cursors: readonly [string, string, string]): Readonly<Record<PageKey, string>> {
  const url = (cursor: string): string => origin + path + "?cursor=" + cursor + "&include_failed=true&limit=8&order=asc";
  return Object.freeze({
    initial: url(cursors[0]),
    older_checkpoint: url(cursors[1]),
    last_completed_checkpoint: url(cursors[2])
  });
}

const samples = Object.freeze({
  project: {
    file: "project-source.json",
    sha256: "3a9d656d5f97bd0914bb95a334368959e70f11ac5035fda7f11135ec9f773c91",
    // The first cursor is the Friendbot funding operation, so every row after it is the burner's own.
    urls: urlSet("/accounts/" + projectAccount + "/operations",
      ["27501113682980865", "27501143747727361", "27501182402437121"])
  },
  "third-party": {
    file: "third-party-source.json",
    sha256: "55a18b2c0c3c31f0631af088d7d10b0b2d1350da0168450b8ba54df3772e2191",
    urls: urlSet("/ledgers/6389159/operations", ["", "27441228953952257", "27441228953956353"])
  }
});

export function sourceUrl(key: PageKey, sample: SampleId = "project"): string {
  return samples[sample].urls[key];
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

export function parseHorizonPage(key: PageKey, payload: unknown, sample: SampleId = "project"): Page {
  return { url: sourceUrl(key, sample), records: parseRecords(object(object(payload)._embedded).records) };
}

export function parseCapture(value: unknown, sample: SampleId = "project"): Cohort {
  const body = object(value);
  if (Object.keys(body).length !== 4 || typeof body.note !== "string" || !body.note.trim() ||
      !pageKeys.every((key) => Object.hasOwn(body, key))) {
    throw new Error("invalid capture keys");
  }
  const capturePage = (key: PageKey): Page => {
    const page = object(body[key]);
    if (page.url !== sourceUrl(key, sample)) throw new Error("capture source URL mismatch");
    return { url: sourceUrl(key, sample), records: parseRecords(page.records) };
  };
  return {
    initial: capturePage("initial"),
    older_checkpoint: capturePage("older_checkpoint"),
    last_completed_checkpoint: capturePage("last_completed_checkpoint")
  };
}

export function loadCapture(sample: SampleId = "project"): Cohort {
  const bytes = readFileSync(new URL("../assets/" + samples[sample].file, import.meta.url));
  if (createHash("sha256").update(bytes).digest("hex") !== samples[sample].sha256) {
    throw new Error("capture integrity mismatch");
  }
  return parseCapture(JSON.parse(bytes.toString("utf8")), sample);
}
