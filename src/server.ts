import { readFile } from "node:fs/promises";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { SampleId } from "./sample.js";
import { loadReplaySource, type SourceMode } from "./source.js";
import { renderPage } from "./view.js";

const css = new URL("../assets/clinic.css", import.meta.url);
const policy = "default-src 'none'; style-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'";

function send(res: ServerResponse, status: number, body: string, mime = "text/plain"): void {
  res.writeHead(status, {
    "Content-Type": mime + "; charset=utf-8",
    "Content-Security-Policy": policy,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    ...(status === 405 ? { Allow: "GET" } : {})
  });
  res.end(body);
}

async function handle(req: IncomingMessage, res: ServerResponse, request?: typeof fetch): Promise<void> {
  if (req.method !== "GET") return send(res, 405, "Method not allowed.");
  const target = req.url ?? "";
  if (!target.startsWith("/") || target.startsWith("//") ||
      target.includes("\\") || target.includes("#")) return send(res, 400, "Invalid request.");
  const rawPath = target.split("?", 1)[0];
  if (rawPath !== "/" && rawPath !== "/clinic.css") return send(res, 404, "Not found.");
  const query = new URLSearchParams(target.slice(rawPath.length));
  if (rawPath === "/clinic.css") {
    if (query.size) return send(res, 400, "Unsupported stylesheet query.");
    return send(res, 200, await readFile(css, "utf8"), "text/css");
  }
  // Only these exact parameters exist: view=replay, source=live (needs view), sample=third-party.
  const allowed = new Map([["view", "replay"], ["source", "live"], ["sample", "third-party"]]);
  const keys = [...query.keys()];
  if (new Set(keys).size !== keys.length ||
      keys.some((key) => allowed.get(key) !== query.get(key)) ||
      (query.has("source") && !query.has("view"))) {
    return send(res, 400, "Unsupported comparison parameters.");
  }
  const compare = query.has("view");
  const mode: SourceMode = query.has("source") ? "live" : "captured";
  const sample: SampleId = query.has("sample") ? "third-party" : "project";
  const source = await loadReplaySource(mode, request, sample);
  send(res, 200, renderPage(source, compare), "text/html");
}

export function createClinicServer(options: { request?: typeof fetch } = {}): Server {
  return createServer((req, res) => {
    void handle(req, res, options.request).catch(() => {
      if (!res.headersSent) send(res, 500, "Local sample unavailable.");
      else res.destroy();
    });
  });
}
