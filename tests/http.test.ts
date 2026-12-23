import assert from "node:assert/strict";
import { once } from "node:events";
import { cp, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import type { Server } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { loadCapture } from "../src/sample.js";
import { createClinicServer } from "../src/server.js";

async function withServer(server: Server, use: (base: string) => Promise<void>): Promise<void> {
  const ready = once(server, "listening");
  server.listen(0, "127.0.0.1");
  await ready;
  try {
    const where = server.address();
    assert.ok(where && typeof where === "object");
    await use("http://127.0.0.1:" + where.port);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

test("loopback default and replay are offline; invalid targets cannot fetch", async () => {
  let requests = 0;
  const server = createClinicServer({ request: async () => {
    requests += 1;
    return new Response(null, { status: 503 });
  } });
  await withServer(server, async (base) => {
    const next = (path: string, init?: RequestInit) => fetch(base + path, init);
    const initial = await next("/");
    assert.equal(initial.status, 200);
    assert.match(initial.headers.get("content-security-policy") ?? "", /form-action 'self'/);
    const start = await initial.text();
    assert.match(start, /Captured Testnet responses/);
    assert.match(start, /Simulated reader stopped after row 3/);
    assert.doesNotMatch(start, /id="comparison"/);
    const compared = await (await next("/?view=replay")).text();
    assert.match(compared, /27501182402437121/);
    assert.match(compared, /27501182402437122/);
    const other = await (await next("/?view=replay&sample=third-party")).text();
    assert.match(other, /Third-party sample/);
    assert.match(other, /27441228953956353/);
    assert.doesNotMatch(other, /27501182402437121/);
    assert.match(compared, /id="comparison"/);
    const css = await next("/clinic.css");
    assert.match(css.headers.get("content-type") ?? "", /text\/css/);
    assert.match(await css.text(), /@media/);
    for (const path of [
      "/?view=replay&cursor=1", "/?view=replay&view=replay&source=live",
      "/?source=live", "/?view=replay&source=captured", "/?source=live&view=other",
      "/?sample=project", "/?sample=third-party&sample=third-party", "/?source=live&sample=third-party",
      "/?view=replay&source=live&endpoint=https%3A%2F%2Fexample.test"
    ]) {
      const res = await next(path);
      assert.equal(res.status, 400);
      assert.doesNotMatch(await res.text(), /example.test/);
    }
    const missing = await next("/wrong");
    assert.equal(missing.status, 404);
    await missing.text();
    const post = await next("/?view=replay&source=live", { method: "POST" });
    assert.equal(post.status, 405);
    assert.equal(post.headers.get("allow"), "GET");
    await post.text();
    assert.equal(requests, 0);
  });
});

test("live HTTP success and unavailable fallback are visibly different", async () => {
  let offline = false;
  const cohort = loadCapture();
  const byUrl = new Map(Object.values(cohort).map((page) => [page.url, page.records]));
  const server = createClinicServer({ request: async (url) => {
    const rows = byUrl.get(String(url));
    assert.ok(rows);
    return offline ? new Response("private upstream diagnostic", { status: 503 }) :
      Response.json({ _embedded: { records: rows } });
  } });
  await withServer(server, async (base) => {
    const read = () => fetch(base + "/?source=live&view=replay").then((res) => res.text());
    const live = await read();
    assert.match(live, /Live Testnet responses/);
    assert.doesNotMatch(live, /Captured Testnet responses/);
    assert.equal((live.match(/<tr data-operation=/g) ?? []).length, 24);
    offline = true;
    const fallback = await read();
    assert.match(fallback, /Captured Testnet responses/);
    assert.match(fallback, /complete captured sample/);
    assert.doesNotMatch(fallback, /Live Testnet responses|private upstream diagnostic/);
    assert.equal((fallback.match(/<tr data-operation=/g) ?? []).length, 24);
  });
});

test("without a valid capture, the actual HTTP app returns no invented results", async () => {
  const root = await mkdtemp(join(tmpdir(), "cursor-clinic-invalid-"));
  try {
    await writeFile(join(root, "package.json"), '{"type":"module"}');
    await cp(new URL("../src/", import.meta.url), join(root, "src"), { recursive: true });
    const isolated = await import(pathToFileURL(join(root, "src/server.js")).href) as unknown as typeof import("../src/server.js");
    let attempted = 0;
    const server = isolated.createClinicServer({ request: async () => {
      attempted += 1;
      return new Response(null, { status: 503 });
    } });
    await withServer(server, async (base) => {
      for (const state of ["missing", "invalid"]) {
        if (state === "invalid") {
          await mkdir(join(root, "assets"));
          await writeFile(join(root, "assets", "project-source.json"), "{}");
        }
        const res = await fetch(base + "/?view=replay&source=live");
        assert.equal(res.status, 500);
        const body = await res.text();
        assert.match(body, /Local sample unavailable/);
        assert.doesNotMatch(body, /data-operation|ENOENT|captur.*integrity/i);
      }
    });
    assert.equal(attempted, 0);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
