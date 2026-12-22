# Cursor Clinic Implementation Plan

**Goal:** Run one local, read-only Stellar Testnet onboarding page that shows exactly which already-handled operation returns from the older saved cursor.
**Architecture:** A single loopback Node process serves native HTML forms and CSS. A fixed-source adapter supplies a captured or wholly validated live result, a pure replay model classifies exact IDs, and the renderer shows every row with visible provenance.
**Tech Stack:** Node >=22.12, npm 11.21.3 verified (npm lockfile v3), strict TypeScript 5.9.3 NodeNext ESM, @types/node 22.19.3, Node HTTP/fetch/test runner, HTML/CSS, QA-only playwright-core 1.56.1 and @sparticuz/chromium 141.0.0 on Linux.
**Source spec:** docs/superpowers/specs/2026-12-22-cursor-clinic-design.md

---

### Task 1: Establish reproducible strict Node tooling

**Files:**
- Modify: `.gitignore`
- Create: `package.json`
- Create: `package-lock.json`
- Create: `tsconfig.json`
- Create: `scripts/build.mjs`
- Test: `tests/tooling.test.ts`

**Effort:** low
**Model tier:** fast
**Provides:** `npm run build -> dist/`, `npm test -> compiled node:test suite`
**Requires:**

- [ ] **Step 1: Create the failing toolchain assertion in `tests/tooling.test.ts`**
      ```ts
      import assert from "node:assert/strict";
      import { readFileSync } from "node:fs";
      import { test } from "node:test";

      test("strict build and exact toolchain pins", () => {
        const json = (path: string): unknown =>
          JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
        assert.deepEqual(json("../../tsconfig.json"), {
          compilerOptions: {
            target: "ES2022", module: "NodeNext", moduleResolution: "NodeNext",
            strict: true, rootDir: ".", outDir: "dist", types: ["node"],
            noEmitOnError: true
          },
          include: ["src/**/*.ts", "tests/**/*.ts"]
        });
        const pkg = json("../../package.json");
        assert.ok(pkg && typeof pkg === "object");
        assert.ok("devDependencies" in pkg);
        assert.deepEqual(pkg.devDependencies, {
          "@types/node": "22.19.3", typescript: "5.9.3"
        });
        assert.equal("dependencies" in pkg, false);
        assert.equal(typeof import.meta.url, "string");
      });
      ```

- [ ] **Step 2: Prove the build entry point is missing**
      Run: `npm run build`
      Expected: FAIL — npm reports missing package.json (ENOENT).

- [ ] **Step 3: Create `package.json`**
      ```json
      {
        "name": "cursor-clinic",
        "version": "0.1.0",
        "private": true,
        "type": "module",
        "engines": { "node": ">=22.12.0" },
        "scripts": {
          "build": "node scripts/build.mjs",
          "start": "node dist/src/start.js",
          "test": "npm run build && node --test \"dist/tests/*.test.js\""
        },
        "devDependencies": {
          "@types/node": "22.19.3",
          "typescript": "5.9.3"
        }
      }
      ```

- [ ] **Step 4: Create `tsconfig.json`**
      ```json
      {
        "compilerOptions": {
          "target": "ES2022",
          "module": "NodeNext",
          "moduleResolution": "NodeNext",
          "strict": true,
          "rootDir": ".",
          "outDir": "dist",
          "types": ["node"],
          "noEmitOnError": true
        },
        "include": ["src/**/*.ts", "tests/**/*.ts"]
      }
      ```

- [ ] **Step 5: Create `scripts/build.mjs`**
      ```js
      import { spawnSync } from "node:child_process";
      import { cpSync, existsSync, rmSync } from "node:fs";
      import { fileURLToPath } from "node:url";

      const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));
      const root = path("../");
      const dist = path("../dist/");
      rmSync(dist, { recursive: true, force: true });
      const r = spawnSync(process.execPath, [
        path("../node_modules/typescript/bin/tsc"), "-p", path("../tsconfig.json")
      ], { cwd: root, stdio: "inherit" });
      if (r.error) throw r.error;
      if (r.status !== 0) process.exit(r.status ?? 1);
      if (existsSync(path("../assets/"))) {
        cpSync(path("../assets/"), path("../dist/assets/"), { recursive: true });
      }
      ```

- [ ] **Step 6: Replace `.gitignore` (keep existing env rules)**
      ```gitignore
      .env
      .env.*
      !.env.example
      /node_modules/
      /.npm-cache/
      /dist/
      /.qa-output/
      ```

- [ ] **Step 7: Generate the pinned lock and restore it**
      Run: `npm install --package-lock-only --cache .npm-cache --ignore-scripts --no-audit --no-fund && npm ci --cache .npm-cache --ignore-scripts --no-audit --no-fund`
      Expected: package-lock.json is created, npm ci exits 0, and no lifecycle scripts run.

- [ ] **Step 8: Prove clean build/toolchain**
      Run: `npm ci --cache .npm-cache --ignore-scripts --no-audit --no-fund && npm test && node node_modules/typescript/bin/tsc --version && printf 'PASS tooling\n'`
      Expected: PASS tooling
      Verification details: TAP reports `strict build and exact toolchain pins`, compiler prints `Version 5.9.3`, last stdout line `PASS tooling`.

- [ ] **Step 9: Commit (orchestrator-performed; executor skips)**
      The orchestrator re-runs the gate and scope-checks the declared paths.
      Message: `build: establish strict local TypeScript tooling`

---

### Task 2: Preserve authentic capture bytes and validate the fixed source shape

**Files:**
- Create: `assets/cursor-clinic-source.json`
- Create: `src/sample.ts`
- Test: `tests/sample.test.ts`

**Depends on:** Task 1
**Effort:** high
**Model tier:** top
**Provides:** `type Operation = Readonly<{ id: string; paging_token: string; type: string; transaction_hash: string }>`, `type PageKey = "initial" | "older_checkpoint" | "last_completed_checkpoint"`, `type Page = Readonly<{ url: string; records: readonly Operation[] }>`, `type Cohort = Readonly<Record<PageKey, Page>>`, `pageKeys: readonly PageKey[]`, `sourceUrl(key: PageKey): string`, `transactionUrl(hash: string): string`, `parseHorizonPage(key: PageKey, payload: unknown): Page`, `loadCapture(): Cohort`
**Requires:** `npm run build -> dist/`

- [ ] **Step 1: Write `tests/sample.test.ts`**
      The upstream `npm run build -> dist/` compiles the test and copies assets. On a fresh worker without the compiler, first run `npm ci --cache .npm-cache --ignore-scripts --no-audit --no-fund`.
      ```ts
      import assert from "node:assert/strict";
      import { createHash } from "node:crypto";
      import { readFileSync } from "node:fs";
      import { test } from "node:test";
      import { loadCapture, pageKeys, parseCapture, parseHorizonPage, sourceUrl, transactionUrl } from "../src/sample.js";

      const base = "https://horizon-testnet.stellar.org/ledgers/6389159/operations";
      const captureFile = new URL("../assets/cursor-clinic-source.json", import.meta.url);

      test("the projected capture and fixed URLs are exact", () => {
        assert.equal(createHash("sha256").update(readFileSync(captureFile)).digest("hex"),
          "55a18b2c0c3c31f0631af088d7d10b0b2d1350da0168450b8ba54df3772e2191");
        const cohort = loadCapture();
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
        const records = loadCapture().older_checkpoint.records;
        assert.deepEqual(parseHorizonPage("older_checkpoint", {
          _embedded: { records }, _links: { self: { href: "https://example.test/not-used" } }
        }), { url: sourceUrl("older_checkpoint"), records });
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
      ```

- [ ] **Step 2: Confirm failure before the source module exists**
      Run: `npm run build`
      Expected: FAIL — TypeScript reports TS2307 for ../src/sample.js.

- [ ] **Step 3: Reconstruct `assets/cursor-clinic-source.json` exactly from the embedded byte payload**
      This is the full projected Step 0 artifact, including note and final LF. It is not a raw envelope or generated transaction. Paste this entire command from the repo root. The command checks SHA before writing.
      ```sh
      node --input-type=commonjs <<'CAPTURE'
      const { createHash } = require("node:crypto");
      const { mkdirSync, writeFileSync } = require("node:fs");
      const bytes = Buffer.from(`
      ewogICJub3RlIjogIlRocmVlIG9yZGluYXJ5IHJlYWQtb25seSBIb3Jpem9uIFRlc3RuZXQgR0VU
      czsgcmVhbCBvcGVyYXRpb24gcmVjb3Jkcy4gVGhlIGNoZWNrcG9pbnQgcG9saWNpZXMgYW5kIGR1
      cGxpY2F0ZSBkZWxpdmVyeSBhcmUgYSBoeXBvdGhldGljYWwgbG9jYWwgY29tcGFyaXNvbiwgbm90
      IGFuIG9ic2VydmVkIHByb2R1Y3Rpb24gZmFpbHVyZSBvciBpbXBsZW1lbnRlZCBhcHAuIiwKICAi
      aW5pdGlhbCI6IHsKICAgICJ1cmwiOiAiaHR0cHM6Ly9ob3Jpem9uLXRlc3RuZXQuc3RlbGxhci5v
      cmcvbGVkZ2Vycy82Mzg5MTU5L29wZXJhdGlvbnM/Y3Vyc29yPSZpbmNsdWRlX2ZhaWxlZD10cnVl
      JmxpbWl0PTgmb3JkZXI9YXNjIiwKICAgICJyZWNvcmRzIjogWwogICAgICB7CiAgICAgICAgImlk
      IjogIjI3NDQxMjI4OTUzOTQ4MTYxIiwKICAgICAgICAicGFnaW5nX3Rva2VuIjogIjI3NDQxMjI4
      OTUzOTQ4MTYxIiwKICAgICAgICAidHlwZSI6ICJjcmVhdGVfYWNjb3VudCIsCiAgICAgICAgInRy
      YW5zYWN0aW9uX2hhc2giOiAiNzRkNzFlNWI2NDQ5NTg5NDEzNGVjYmU3NWQxYjZlYTBiYTY3ZTJh
      NWY4NWU5Y2M3MmFjNjFhNDE0N2U0YzA5ZCIKICAgICAgfSwKICAgICAgewogICAgICAgICJpZCI6
      ICIyNzQ0MTIyODk1Mzk1MjI1NyIsCiAgICAgICAgInBhZ2luZ190b2tlbiI6ICIyNzQ0MTIyODk1
      Mzk1MjI1NyIsCiAgICAgICAgInR5cGUiOiAicGF5bWVudCIsCiAgICAgICAgInRyYW5zYWN0aW9u
      X2hhc2giOiAiZjEyYTY2NzM1MDJlMWM5OTc2ODRiNjcyNDg5ZWY3NTkzZWRkZmQyYzIyYThiMjlm
      NTM0NDZhZWZmYjgxMjM0YSIKICAgICAgfSwKICAgICAgewogICAgICAgICJpZCI6ICIyNzQ0MTIy
      ODk1Mzk1NjM1MyIsCiAgICAgICAgInBhZ2luZ190b2tlbiI6ICIyNzQ0MTIyODk1Mzk1NjM1MyIs
      CiAgICAgICAgInR5cGUiOiAicGF5bWVudCIsCiAgICAgICAgInRyYW5zYWN0aW9uX2hhc2giOiAi
      OWI3MTA0MTEwM2RjYTViMGQ2NjE0NGRkNmY1MDFhMjNkZDhhZWFjODY1ZjM3YTkwNGU3OGRjYmUx
      YjI5NDJiNSIKICAgICAgfSwKICAgICAgewogICAgICAgICJpZCI6ICIyNzQ0MTIyODk1Mzk1NjM1
      NCIsCiAgICAgICAgInBhZ2luZ190b2tlbiI6ICIyNzQ0MTIyODk1Mzk1NjM1NCIsCiAgICAgICAg
      InR5cGUiOiAicGF5bWVudCIsCiAgICAgICAgInRyYW5zYWN0aW9uX2hhc2giOiAiOWI3MTA0MTEw
      M2RjYTViMGQ2NjE0NGRkNmY1MDFhMjNkZDhhZWFjODY1ZjM3YTkwNGU3OGRjYmUxYjI5NDJiNSIK
      ICAgICAgfSwKICAgICAgewogICAgICAgICJpZCI6ICIyNzQ0MTIyODk1Mzk2MDQ0OSIsCiAgICAg
      ICAgInBhZ2luZ190b2tlbiI6ICIyNzQ0MTIyODk1Mzk2MDQ0OSIsCiAgICAgICAgInR5cGUiOiAi
      cGF5bWVudCIsCiAgICAgICAgInRyYW5zYWN0aW9uX2hhc2giOiAiNTFhZWQwNDU4ZWM5M2JhMTVl
      ZjE1YmM2MDU4MDgwZjFmODg3YmVmYWNjYzUwNzYxZWZjNDBiMTgxM2Q3NWNjZCIKICAgICAgfSwK
      ICAgICAgewogICAgICAgICJpZCI6ICIyNzQ0MTIyODk1Mzk2NDU0NSIsCiAgICAgICAgInBhZ2lu
      Z190b2tlbiI6ICIyNzQ0MTIyODk1Mzk2NDU0NSIsCiAgICAgICAgInR5cGUiOiAiY3JlYXRlX2Fj
      Y291bnQiLAogICAgICAgICJ0cmFuc2FjdGlvbl9oYXNoIjogImEzOTQ2NDc1MzhlNjFhM2U3ZWI4
      NjQxZTkxYzIwYmNlYTQ1MGEwYWRiY2ZjYmE0Y2I0NjEwNjJkZDUxYmI3ZmUiCiAgICAgIH0sCiAg
      ICAgIHsKICAgICAgICAiaWQiOiAiMjc0NDEyMjg5NTM5Njg2NDEiLAogICAgICAgICJwYWdpbmdf
      dG9rZW4iOiAiMjc0NDEyMjg5NTM5Njg2NDEiLAogICAgICAgICJ0eXBlIjogImNyZWF0ZV9hY2Nv
      dW50IiwKICAgICAgICAidHJhbnNhY3Rpb25faGFzaCI6ICIwMmZhMDY2NjllMmVhMzc5NTBhMThk
      NmZkNzNlMGM1MzIzNmRlNTkzMGM2ODcwMjE0MjYwMDk0OWM4Zjk4MDEzIgogICAgICB9LAogICAg
      ICB7CiAgICAgICAgImlkIjogIjI3NDQxMjI4OTUzOTcyNzM3IiwKICAgICAgICAicGFnaW5nX3Rv
      a2VuIjogIjI3NDQxMjI4OTUzOTcyNzM3IiwKICAgICAgICAidHlwZSI6ICJjcmVhdGVfYWNjb3Vu
      dCIsCiAgICAgICAgInRyYW5zYWN0aW9uX2hhc2giOiAiZGQ0YzZhYWRlZjcyMDU3MDBjMjc3ZmZi
      OGI1ZTEyODhkZTU2YWQ0MTVmYTI2NDE2NDZkMDc2MmQ1NjA1NTk0NyIKICAgICAgfQogICAgXQog
      IH0sCiAgIm9sZGVyX2NoZWNrcG9pbnQiOiB7CiAgICAidXJsIjogImh0dHBzOi8vaG9yaXpvbi10
      ZXN0bmV0LnN0ZWxsYXIub3JnL2xlZGdlcnMvNjM4OTE1OS9vcGVyYXRpb25zP2N1cnNvcj0yNzQ0
      MTIyODk1Mzk1MjI1NyZpbmNsdWRlX2ZhaWxlZD10cnVlJmxpbWl0PTgmb3JkZXI9YXNjIiwKICAg
      ICJyZWNvcmRzIjogWwogICAgICB7CiAgICAgICAgImlkIjogIjI3NDQxMjI4OTUzOTU2MzUzIiwK
      ICAgICAgICAicGFnaW5nX3Rva2VuIjogIjI3NDQxMjI4OTUzOTU2MzUzIiwKICAgICAgICAidHlw
      ZSI6ICJwYXltZW50IiwKICAgICAgICAidHJhbnNhY3Rpb25faGFzaCI6ICI5YjcxMDQxMTAzZGNh
      NWIwZDY2MTQ0ZGQ2ZjUwMWEyM2RkOGFlYWM4NjVmMzdhOTA0ZTc4ZGNiZTFiMjk0MmI1IgogICAg
      ICB9LAogICAgICB7CiAgICAgICAgImlkIjogIjI3NDQxMjI4OTUzOTU2MzU0IiwKICAgICAgICAi
      cGFnaW5nX3Rva2VuIjogIjI3NDQxMjI4OTUzOTU2MzU0IiwKICAgICAgICAidHlwZSI6ICJwYXlt
      ZW50IiwKICAgICAgICAidHJhbnNhY3Rpb25faGFzaCI6ICI5YjcxMDQxMTAzZGNhNWIwZDY2MTQ0
      ZGQ2ZjUwMWEyM2RkOGFlYWM4NjVmMzdhOTA0ZTc4ZGNiZTFiMjk0MmI1IgogICAgICB9LAogICAg
      ICB7CiAgICAgICAgImlkIjogIjI3NDQxMjI4OTUzOTYwNDQ5IiwKICAgICAgICAicGFnaW5nX3Rv
      a2VuIjogIjI3NDQxMjI4OTUzOTYwNDQ5IiwKICAgICAgICAidHlwZSI6ICJwYXltZW50IiwKICAg
      ICAgICAidHJhbnNhY3Rpb25faGFzaCI6ICI1MWFlZDA0NThlYzkzYmExNWVmMTViYzYwNTgwODBm
      MWY4ODdiZWZhY2NjNTA3NjFlZmM0MGIxODEzZDc1Y2NkIgogICAgICB9LAogICAgICB7CiAgICAg
      ICAgImlkIjogIjI3NDQxMjI4OTUzOTY0NTQ1IiwKICAgICAgICAicGFnaW5nX3Rva2VuIjogIjI3
      NDQxMjI4OTUzOTY0NTQ1IiwKICAgICAgICAidHlwZSI6ICJjcmVhdGVfYWNjb3VudCIsCiAgICAg
      ICAgInRyYW5zYWN0aW9uX2hhc2giOiAiYTM5NDY0NzUzOGU2MWEzZTdlYjg2NDFlOTFjMjBiY2Vh
      NDUwYTBhZGJjZmNiYTRjYjQ2MTA2MmRkNTFiYjdmZSIKICAgICAgfSwKICAgICAgewogICAgICAg
      ICJpZCI6ICIyNzQ0MTIyODk1Mzk2ODY0MSIsCiAgICAgICAgInBhZ2luZ190b2tlbiI6ICIyNzQ0
      MTIyODk1Mzk2ODY0MSIsCiAgICAgICAgInR5cGUiOiAiY3JlYXRlX2FjY291bnQiLAogICAgICAg
      ICJ0cmFuc2FjdGlvbl9oYXNoIjogIjAyZmEwNjY2OWUyZWEzNzk1MGExOGQ2ZmQ3M2UwYzUzMjM2
      ZGU1OTMwYzY4NzAyMTQyNjAwOTQ5YzhmOTgwMTMiCiAgICAgIH0sCiAgICAgIHsKICAgICAgICAi
      aWQiOiAiMjc0NDEyMjg5NTM5NzI3MzciLAogICAgICAgICJwYWdpbmdfdG9rZW4iOiAiMjc0NDEy
      Mjg5NTM5NzI3MzciLAogICAgICAgICJ0eXBlIjogImNyZWF0ZV9hY2NvdW50IiwKICAgICAgICAi
      dHJhbnNhY3Rpb25faGFzaCI6ICJkZDRjNmFhZGVmNzIwNTcwMGMyNzdmZmI4YjVlMTI4OGRlNTZh
      ZDQxNWZhMjY0MTY0NmQwNzYyZDU2MDU1OTQ3IgogICAgICB9LAogICAgICB7CiAgICAgICAgImlk
      IjogIjI3NDQxMjI4OTUzOTc2ODMzIiwKICAgICAgICAicGFnaW5nX3Rva2VuIjogIjI3NDQxMjI4
      OTUzOTc2ODMzIiwKICAgICAgICAidHlwZSI6ICJhY2NvdW50X21lcmdlIiwKICAgICAgICAidHJh
      bnNhY3Rpb25faGFzaCI6ICIyNWM5NWI4NzI3MzdhOGE0NWZlOTE0ZjAyMDVmMmE3MjExZjBiNDg4
      NmM2NzYzMDk0Y2U1MTVhZjBjZGJmYWM5IgogICAgICB9LAogICAgICB7CiAgICAgICAgImlkIjog
      IjI3NDQxMjI4OTUzOTgwOTI5IiwKICAgICAgICAicGFnaW5nX3Rva2VuIjogIjI3NDQxMjI4OTUz
      OTgwOTI5IiwKICAgICAgICAidHlwZSI6ICJjaGFuZ2VfdHJ1c3QiLAogICAgICAgICJ0cmFuc2Fj
      dGlvbl9oYXNoIjogIjA2OTEwZmRlYTYzY2I1ODJhMzJiOWM2ZjlkZTljNGU0NThjYWQ3NDBkMjNl
      OWVlN2U2OTdiMDFkZDZlYzM4YjEiCiAgICAgIH0KICAgIF0KICB9LAogICJsYXN0X2NvbXBsZXRl
      ZF9jaGVja3BvaW50IjogewogICAgInVybCI6ICJodHRwczovL2hvcml6b24tdGVzdG5ldC5zdGVs
      bGFyLm9yZy9sZWRnZXJzLzYzODkxNTkvb3BlcmF0aW9ucz9jdXJzb3I9Mjc0NDEyMjg5NTM5NTYz
      NTMmaW5jbHVkZV9mYWlsZWQ9dHJ1ZSZsaW1pdD04Jm9yZGVyPWFzYyIsCiAgICAicmVjb3JkcyI6
      IFsKICAgICAgewogICAgICAgICJpZCI6ICIyNzQ0MTIyODk1Mzk1NjM1NCIsCiAgICAgICAgInBh
      Z2luZ190b2tlbiI6ICIyNzQ0MTIyODk1Mzk1NjM1NCIsCiAgICAgICAgInR5cGUiOiAicGF5bWVu
      dCIsCiAgICAgICAgInRyYW5zYWN0aW9uX2hhc2giOiAiOWI3MTA0MTEwM2RjYTViMGQ2NjE0NGRk
      NmY1MDFhMjNkZDhhZWFjODY1ZjM3YTkwNGU3OGRjYmUxYjI5NDJiNSIKICAgICAgfSwKICAgICAg
      ewogICAgICAgICJpZCI6ICIyNzQ0MTIyODk1Mzk2MDQ0OSIsCiAgICAgICAgInBhZ2luZ190b2tl
      biI6ICIyNzQ0MTIyODk1Mzk2MDQ0OSIsCiAgICAgICAgInR5cGUiOiAicGF5bWVudCIsCiAgICAg
      ICAgInRyYW5zYWN0aW9uX2hhc2giOiAiNTFhZWQwNDU4ZWM5M2JhMTVlZjE1YmM2MDU4MDgwZjFm
      ODg3YmVmYWNjYzUwNzYxZWZjNDBiMTgxM2Q3NWNjZCIKICAgICAgfSwKICAgICAgewogICAgICAg
      ICJpZCI6ICIyNzQ0MTIyODk1Mzk2NDU0NSIsCiAgICAgICAgInBhZ2luZ190b2tlbiI6ICIyNzQ0
      MTIyODk1Mzk2NDU0NSIsCiAgICAgICAgInR5cGUiOiAiY3JlYXRlX2FjY291bnQiLAogICAgICAg
      ICJ0cmFuc2FjdGlvbl9oYXNoIjogImEzOTQ2NDc1MzhlNjFhM2U3ZWI4NjQxZTkxYzIwYmNlYTQ1
      MGEwYWRiY2ZjYmE0Y2I0NjEwNjJkZDUxYmI3ZmUiCiAgICAgIH0sCiAgICAgIHsKICAgICAgICAi
      aWQiOiAiMjc0NDEyMjg5NTM5Njg2NDEiLAogICAgICAgICJwYWdpbmdfdG9rZW4iOiAiMjc0NDEy
      Mjg5NTM5Njg2NDEiLAogICAgICAgICJ0eXBlIjogImNyZWF0ZV9hY2NvdW50IiwKICAgICAgICAi
      dHJhbnNhY3Rpb25faGFzaCI6ICIwMmZhMDY2NjllMmVhMzc5NTBhMThkNmZkNzNlMGM1MzIzNmRl
      NTkzMGM2ODcwMjE0MjYwMDk0OWM4Zjk4MDEzIgogICAgICB9LAogICAgICB7CiAgICAgICAgImlk
      IjogIjI3NDQxMjI4OTUzOTcyNzM3IiwKICAgICAgICAicGFnaW5nX3Rva2VuIjogIjI3NDQxMjI4
      OTUzOTcyNzM3IiwKICAgICAgICAidHlwZSI6ICJjcmVhdGVfYWNjb3VudCIsCiAgICAgICAgInRy
      YW5zYWN0aW9uX2hhc2giOiAiZGQ0YzZhYWRlZjcyMDU3MDBjMjc3ZmZiOGI1ZTEyODhkZTU2YWQ0
      MTVmYTI2NDE2NDZkMDc2MmQ1NjA1NTk0NyIKICAgICAgfSwKICAgICAgewogICAgICAgICJpZCI6
      ICIyNzQ0MTIyODk1Mzk3NjgzMyIsCiAgICAgICAgInBhZ2luZ190b2tlbiI6ICIyNzQ0MTIyODk1
      Mzk3NjgzMyIsCiAgICAgICAgInR5cGUiOiAiYWNjb3VudF9tZXJnZSIsCiAgICAgICAgInRyYW5z
      YWN0aW9uX2hhc2giOiAiMjVjOTViODcyNzM3YThhNDVmZTkxNGYwMjA1ZjJhNzIxMWYwYjQ4ODZj
      Njc2MzA5NGNlNTE1YWYwY2RiZmFjOSIKICAgICAgfSwKICAgICAgewogICAgICAgICJpZCI6ICIy
      NzQ0MTIyODk1Mzk4MDkyOSIsCiAgICAgICAgInBhZ2luZ190b2tlbiI6ICIyNzQ0MTIyODk1Mzk4
      MDkyOSIsCiAgICAgICAgInR5cGUiOiAiY2hhbmdlX3RydXN0IiwKICAgICAgICAidHJhbnNhY3Rp
      b25faGFzaCI6ICIwNjkxMGZkZWE2M2NiNTgyYTMyYjljNmY5ZGU5YzRlNDU4Y2FkNzQwZDIzZTll
      ZTdlNjk3YjAxZGQ2ZWMzOGIxIgogICAgICB9LAogICAgICB7CiAgICAgICAgImlkIjogIjI3NDQx
      MjI4OTUzOTgwOTMwIiwKICAgICAgICAicGFnaW5nX3Rva2VuIjogIjI3NDQxMjI4OTUzOTgwOTMw
      IiwKICAgICAgICAidHlwZSI6ICJjaGFuZ2VfdHJ1c3QiLAogICAgICAgICJ0cmFuc2FjdGlvbl9o
      YXNoIjogIjA2OTEwZmRlYTYzY2I1ODJhMzJiOWM2ZjlkZTljNGU0NThjYWQ3NDBkMjNlOWVlN2U2
      OTdiMDFkZDZlYzM4YjEiCiAgICAgIH0KICAgIF0KICB9Cn0K
      `, "base64");
      if (createHash("sha256").update(bytes).digest("hex") !==
          "55a18b2c0c3c31f0631af088d7d10b0b2d1350da0168450b8ba54df3772e2191") {
        throw new Error("capture receipt mismatch");
      }
      mkdirSync("assets", { recursive: true });
      writeFileSync("assets/cursor-clinic-source.json", bytes);
      CAPTURE
      ```

- [ ] **Step 4: Create `src/sample.ts`**
      ```ts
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
      ```

- [ ] **Step 5: Prove validated capture/source shape**
      Run: `npm ci --cache .npm-cache --ignore-scripts --no-audit --no-fund && npm run build && node --test dist/tests/sample.test.js && printf 'PASS capture\n'`
      Expected: PASS capture
      Verification details: both capture tests pass and last stdout line is `PASS capture`.

- [ ] **Step 6: Commit (orchestrator-performed; executor skips)**
      The orchestrator re-runs the gate and scope-checks the declared paths.
      Message: `feat: preserve and validate the fixed Horizon sample`

---

### Task 3: Classify repeat by exact handled ID

**Files:**
- Create: `src/replay.ts`
- Test: `tests/replay.test.ts`

**Depends on:** Task 1, Task 2
**Effort:** medium
**Provides:** `deriveReplay(cohort: Cohort): ReplayModel`, `type ReplayRow = Readonly<{ operation: Operation; repeated: boolean; first: boolean; initialRow: number | null }>`, `type ReplayBranch = Readonly<{ cursor: string; page: Page; rows: readonly ReplayRow[]; firstId: string }>`, `type ReplayModel = Readonly<{ initial: Page; stopAfter: 3; older: ReplayBranch; lastCompleted: ReplayBranch }>`
**Requires:** `npm run build -> dist/`, `type Operation = Readonly<{ id: string; paging_token: string; type: string; transaction_hash: string }>`, `type PageKey = "initial" | "older_checkpoint" | "last_completed_checkpoint"`, `type Page = Readonly<{ url: string; records: readonly Operation[] }>`, `type Cohort = Readonly<Record<PageKey, Page>>`, `loadCapture(): Cohort`

- [ ] **Step 1: Create `tests/replay.test.ts`**
      `npm run build -> dist/` compiles tests; on a fresh worker without the compiler first run `npm ci --cache .npm-cache --ignore-scripts --no-audit --no-fund`. Upstream: `type Operation = Readonly<{ id: string; paging_token: string; type: string; transaction_hash: string }>`; `type PageKey = "initial" | "older_checkpoint" | "last_completed_checkpoint"`; `type Page = Readonly<{ url: string; records: readonly Operation[] }>`; `type Cohort = Readonly<Record<PageKey, Page>>`; `loadCapture(): Cohort`.
      ```ts
      import assert from "node:assert/strict";
      import { test } from "node:test";
      import { deriveReplay } from "../src/replay.js";
      import { loadCapture, type Cohort } from "../src/sample.js";

      test("the one repeated handled operation is row three and all rows survive", () => {
        const cohort = loadCapture();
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

      test("classification uses exact IDs, not coerced numbers, cursors, hashes or branch overlap", () => {
        const c = loadCapture();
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
      ```

- [ ] **Step 2: Confirm the missing replay module fails compilation**
      Run: `npm run build`
      Expected: FAIL — TS2307 for ../src/replay.js.

- [ ] **Step 3: Create `src/replay.ts`**
      The upstream `type Cohort = Readonly<Record<PageKey, Page>>` contains three independent, ordered pages; `type Page = Readonly<{ url: string; records: readonly Operation[] }>`; `type Operation = Readonly<{ id: string; paging_token: string; type: string; transaction_hash: string }>`.
      ```ts
      import type { Cohort, Operation, Page } from "./sample.js";

      export type ReplayRow = Readonly<{ operation: Operation; repeated: boolean; first: boolean; initialRow: number | null }>;
      export type ReplayBranch = Readonly<{ cursor: string; page: Page; rows: readonly ReplayRow[]; firstId: string }>;
      export type ReplayModel = Readonly<{ initial: Page; stopAfter: 3; older: ReplayBranch; lastCompleted: ReplayBranch }>;

      export function deriveReplay(cohort: Cohort): ReplayModel {
        const { initial, older_checkpoint, last_completed_checkpoint } = cohort;
        const stopAfter = 3;
        const handled = new Set(initial.records.slice(0, stopAfter).map((r) => r.id));
        const branch = (cursor: string, page: Page): ReplayBranch => ({
          cursor,
          page,
          firstId: page.records[0].id,
          rows: page.records.map((operation, index) => {
            const initialIndex = initial.records.findIndex(({ id }) => id === operation.id);
            return {
              operation, repeated: handled.has(operation.id), first: index === 0,
              initialRow: initialIndex < 0 ? null : initialIndex + 1
            };
          })
        });
        return {
          initial, stopAfter,
          older: branch(initial.records[1].paging_token, older_checkpoint),
          lastCompleted: branch(initial.records[2].paging_token, last_completed_checkpoint)
        };
      }
      ```

- [ ] **Step 4: Prove the exact replay behavior**
      Run: `npm ci --cache .npm-cache --ignore-scripts --no-audit --no-fund && npm run build && node --test dist/tests/replay.test.js && printf 'PASS replay\n'`
      Expected: PASS replay
      Verification details: both model tests succeed and last stdout line is `PASS replay`.

- [ ] **Step 5: Commit (orchestrator-performed; executor skips)**
      The orchestrator re-runs the gate and scope-checks the declared paths.
      Message: `feat: classify repeats against the handled operation prefix`

---

### Task 4: Load one captured or one wholly verified live cohort

**Files:**
- Create: `src/source.ts`
- Test: `tests/source.test.ts`

**Depends on:** Task 1, Task 2
**Effort:** high
**Model tier:** top
**Provides:** `type SourceMode = "captured" | "live"`, `type SourceResult = { mode: "captured"; cohort: Cohort; fallbackReason?: "unavailable" | "sample-mismatch" } | { mode: "live"; cohort: Cohort }`, `loadReplaySource(mode: SourceMode, request?: typeof fetch): Promise<SourceResult>`
**Requires:** `npm run build -> dist/`, `type Operation = Readonly<{ id: string; paging_token: string; type: string; transaction_hash: string }>`, `type PageKey = "initial" | "older_checkpoint" | "last_completed_checkpoint"`, `type Page = Readonly<{ url: string; records: readonly Operation[] }>`, `type Cohort = Readonly<Record<PageKey, Page>>`, `sourceUrl(key: PageKey): string`, `parseHorizonPage(key: PageKey, payload: unknown): Page`, `loadCapture(): Cohort`

- [ ] **Step 1: Create `tests/source.test.ts`**
      On a fresh worker without the compiler first run `npm ci --cache .npm-cache --ignore-scripts --no-audit --no-fund`; `npm run build -> dist/`. Upstream: `type Operation = Readonly<{ id: string; paging_token: string; type: string; transaction_hash: string }>`, `type PageKey = "initial" | "older_checkpoint" | "last_completed_checkpoint"`, `type Page = Readonly<{ url: string; records: readonly Operation[] }>`, `type Cohort = Readonly<Record<PageKey, Page>>`, `sourceUrl(key: PageKey): string`, `parseHorizonPage(key: PageKey, payload: unknown): Page`, `loadCapture(): Cohort`.
      ```ts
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
        assert.deepEqual(capture, { mode: "captured", cohort: specimen });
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
        assert.deepEqual(await pending, { mode: "live", cohort: specimen });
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
          assert.deepEqual(result, { mode: "captured", cohort: specimen, fallbackReason: "unavailable" });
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
        assert.deepEqual(result, { mode: "captured", cohort: specimen, fallbackReason: "sample-mismatch" });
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
        assert.deepEqual(await pending, { mode: "captured", cohort: specimen, fallbackReason: "unavailable" });
        assert.equal(signals.size, 1);
        assert.equal([...signals][0].aborted, true);
      });
      ```

- [ ] **Step 2: Confirm the live-source module is missing**
      Run: `npm run build`
      Expected: FAIL — TS2307 for ../src/source.js.

- [ ] **Step 3: Create `src/source.ts`**
      Upstream: `type Operation = Readonly<{ id: string; paging_token: string; type: string; transaction_hash: string }>`, `type PageKey = "initial" | "older_checkpoint" | "last_completed_checkpoint"`; `type Page = Readonly<{ url: string; records: readonly Operation[] }>`; `type Cohort = Readonly<Record<PageKey, Page>>`; `sourceUrl(key: PageKey): string`; `parseHorizonPage(key: PageKey, payload: unknown): Page`; `loadCapture(): Cohort`.
      ```ts
      import { loadCapture, parseHorizonPage, sourceUrl, type Cohort, type Page, type PageKey } from "./sample.js";

      export type SourceMode = "captured" | "live";
      export type SourceResult = { mode: "captured"; cohort: Cohort; fallbackReason?: "unavailable" | "sample-mismatch" } | { mode: "live"; cohort: Cohort };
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

      export async function loadReplaySource(mode: SourceMode, request: typeof fetch = fetch): Promise<SourceResult> {
        const captured = loadCapture();
        if (mode === "captured") return { mode, cohort: captured };
        const controller = new AbortController();
        const end = performance.now() + ceilingMs;
        let timeout: ReturnType<typeof setTimeout> | undefined;
        const deadline = new Promise<never>((_resolve, reject) => {
          timeout = setTimeout(() => reject(new Error("live deadline")), ceilingMs);
        });
        const page = async (key: PageKey): Promise<Page> => {
          const response = await request(sourceUrl(key), {
            method: "GET", redirect: "error", credentials: "omit", cache: "no-store", signal: controller.signal
          });
          if (!response.ok) throw new Error("non-success status");
          const parsed = parseHorizonPage(key, await readJson(response));
          if (performance.now() >= end) throw new Error("live deadline");
          if (!samePage(parsed, captured[key])) throw new SampleMismatch();
          return parsed;
        };
        try {
          const [initial, older_checkpoint, last_completed_checkpoint] = await Promise.race([
            Promise.all([page("initial"), page("older_checkpoint"), page("last_completed_checkpoint")]),
            deadline
          ]);
          return { mode: "live", cohort: { initial, older_checkpoint, last_completed_checkpoint } };
        } catch (error) {
          return { mode: "captured", cohort: captured,
            fallbackReason: error instanceof SampleMismatch ? "sample-mismatch" : "unavailable" };
        } finally {
          clearTimeout(timeout);
          controller.abort();
        }
      }
      ```

- [ ] **Step 4: Prove deterministic source behavior without a live GET**
      Run: `npm ci --cache .npm-cache --ignore-scripts --no-audit --no-fund && npm run build && node --test dist/tests/source.test.js && printf 'PASS source\n'`
      Expected: PASS source
      Verification details: five source tests succeed, including the mocked deadline, and last stdout line is `PASS source`.

- [ ] **Step 5: Commit (orchestrator-performed; executor skips)**
      The orchestrator re-runs the gate and scope-checks the declared paths.
      Message: `feat: add bounded atomic Testnet verification`

---

### Task 5: Render the accessible before and comparison states

**Files:**
- Create: `src/view.ts`
- Test: `tests/view.test.ts`

**Depends on:** Task 1, Task 2, Task 3, Task 4
**Effort:** high
**Model tier:** top
**Provides:** `renderPage(source: SourceResult, showReplay: boolean): string`
**Requires:** `npm run build -> dist/`, `type Operation = Readonly<{ id: string; paging_token: string; type: string; transaction_hash: string }>`, `type PageKey = "initial" | "older_checkpoint" | "last_completed_checkpoint"`, `type Page = Readonly<{ url: string; records: readonly Operation[] }>`, `type Cohort = Readonly<Record<PageKey, Page>>`, `transactionUrl(hash: string): string`, `loadCapture(): Cohort`, `deriveReplay(cohort: Cohort): ReplayModel`, `type ReplayRow = Readonly<{ operation: Operation; repeated: boolean; first: boolean; initialRow: number | null }>`, `type ReplayBranch = Readonly<{ cursor: string; page: Page; rows: readonly ReplayRow[]; firstId: string }>`, `type ReplayModel = Readonly<{ initial: Page; stopAfter: 3; older: ReplayBranch; lastCompleted: ReplayBranch }>`, `type SourceResult = { mode: "captured"; cohort: Cohort; fallbackReason?: "unavailable" | "sample-mismatch" } | { mode: "live"; cohort: Cohort }`

- [ ] **Step 1: Create `tests/view.test.ts`**
      On a fresh worker without the compiler first run `npm ci --cache .npm-cache --ignore-scripts --no-audit --no-fund`; `npm run build -> dist/`. Upstream: `loadCapture(): Cohort`; `type Cohort = Readonly<Record<PageKey, Page>>`, where `PageKey` keys are `initial`, `older_checkpoint` and `last_completed_checkpoint` and `type Page = Readonly<{ url: string; records: readonly Operation[] }>`.
      ```ts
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
      ```

- [ ] **Step 2: Verify red at the view boundary**
      Run: `npm run build`
      Expected: FAIL — TS2307 for ../src/view.js.

- [ ] **Step 3: Create `src/view.ts`**
      Upstream: `type Operation = Readonly<{ id: string; paging_token: string; type: string; transaction_hash: string }>`; `type PageKey = "initial" | "older_checkpoint" | "last_completed_checkpoint"`; `type Page = Readonly<{ url: string; records: readonly Operation[] }>`; `type Cohort = Readonly<Record<PageKey, Page>>`; `transactionUrl(hash: string): string`; `deriveReplay(cohort: Cohort): ReplayModel`; `type ReplayRow = Readonly<{ operation: Operation; repeated: boolean; first: boolean; initialRow: number | null }>`; `type ReplayBranch = Readonly<{ cursor: string; page: Page; rows: readonly ReplayRow[]; firstId: string }>`; `type ReplayModel = Readonly<{ initial: Page; stopAfter: 3; older: ReplayBranch; lastCompleted: ReplayBranch }>`; `type SourceResult = { mode: "captured"; cohort: Cohort; fallbackReason?: "unavailable" | "sample-mismatch" } | { mode: "live"; cohort: Cohort }`.
      ```ts
      import { deriveReplay, type ReplayBranch } from "./replay.js";
      import { transactionUrl, type Operation } from "./sample.js";
      import type { SourceResult } from "./source.js";

      const entities: Record<string, string> = {
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
      };
      const h = (text: string): string => text.replace(/[&<>"']/g, (mark) => entities[mark]);
      const code = (text: string): string => "<code>" + h(text) + "</code>";
      const link = (href: string, text: string): string => '<a href="' + h(href) + '">' + h(text) + "</a>";

      function table(caption: string, rows: ReadonlyArray<{
        operation: Operation; marker: string
      }>): string {
        const body = rows.map(({ operation, marker }) => {
          const rowId = operation.id;
          const transaction = link(transactionUrl(operation.transaction_hash), "Source transaction for " + rowId);
          return '<tr data-operation="' + h(rowId) + '"><th scope="row">' + code(rowId) +
            "</th><td>" + h(operation.type) + "</td><td>" + transaction +
            (marker ? '<span class="marker">' + h(marker) + "</span>" : "") + "</td></tr>";
        }).join("");
        return "<table><caption>" + h(caption) + "</caption><thead><tr>" +
          '<th scope="col">Operation ID</th><th scope="col">Type</th><th scope="col">Source and status</th>' +
          "</tr></thead><tbody>" + body + "</tbody></table>";
      }

      function branch(title: string, resume: ReplayBranch, publicId: string): string {
        return '<article id="' + publicId + '"><h3>' + h(title) + "</h3><p>Saved after " +
          (publicId === "older" ? "row 2" : "row 3") + ": " + code(resume.cursor) + "</p>" +
          table(title + " returned operations", resume.rows.map(({ operation, repeated, first, initialRow }) => ({
            operation,
            marker: repeated ? "Repeated · row " + initialRow :
              first && publicId === "last-completed" && initialRow !== null ? "Starts at row " + initialRow :
              first ? "First result" : ""
          }))) + "</article>";
      }

      function status(source: SourceResult): string {
        const label = source.mode === "live" ? "Live Testnet responses" : "Captured Testnet responses";
        const reason = source.mode === "captured" ? source.fallbackReason : undefined;
        return '<p class="provenance">' + label + "</p>" +
          (reason ? '<p id="fallback-reason">' +
          (reason === "sample-mismatch" ? "Live Testnet did not match this fixed sample." :
            "Live Testnet could not be read within this attempt.") +
          " Showing the complete captured sample.</p>" : "");
      }

      export function renderPage(source: SourceResult, showReplay: boolean): string {
        const model = deriveReplay(source.cohort);
        const initial = table("Initial window", model.initial.records.map((operation, index) => ({
          operation, marker: index === model.stopAfter - 1 ? "Simulated stop after row 3" : ""
        })));
        const initialLink = link(model.initial.url, "Initial Horizon request");
        const panel = showReplay ? '<section id="comparison" tabindex="-1" aria-labelledby="comparison-title">' +
          '<h2 id="comparison-title">Compare the two resumes</h2>' + status(source) +
          '<p class="result" id="result-summary">The older save returns ' + code(model.older.firstId) +
          " again. The last-completed save starts with " + code(model.lastCompleted.firstId) + ".</p>" +
          '<p class="sources">' + initialLink + " · " +
          link(model.older.page.url, "Older-resume Horizon request") + " · " +
          link(model.lastCompleted.page.url, "Last-completed-resume Horizon request") + "</p>" +
          '<div class="branches">' + branch("Older save", model.older, "older") +
          branch("Last-completed save", model.lastCompleted, "last-completed") + "</div>" +
          '<p class="actions">' + link("/?view=replay&source=live#comparison", "Try live Testnet") +
          " · " + link("/", "Reset exercise") + "</p></section>" : "";
        return '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
          '<meta name="viewport" content="width=device-width, initial-scale=1">' +
          '<title>Cursor Clinic</title><link rel="stylesheet" href="/clinic.css"></head><body><main>' +
          '<header><p class="eyebrow">STELLAR TESTNET · LEDGER 6389159</p><h1>Cursor Clinic</h1>' +
          '<p>See which operation is read again after a simulated restart.</p>' +
          (showReplay ? "" : status(source)) + "</header>" +
          '<section aria-labelledby="initial-title"><h2 id="initial-title">Before the restart</h2>' +
          '<p><strong>Simulated reader stopped after row 3.</strong> The operations are from a fixed Testnet sample.</p>' +
          '<dl class="cursors"><div><dt>Older save · after row 2</dt><dd>' + code(model.older.cursor) +
          '</dd></div><div><dt>Last-completed save · after row 3</dt><dd>' + code(model.lastCompleted.cursor) +
          '</dd></div></dl><form method="get" action="/#comparison">' +
          '<input type="hidden" name="view" value="replay"><button type="submit">Resume both</button></form>' +
          initial + "<p>" + initialLink + "</p></section>" + panel +
          "<footer><p>Reader behavior was simulated. These responses are not a full ledger inventory or a reliability guarantee.</p></footer>" +
          "</main></body></html>";
      }
      ```

- [ ] **Step 4: Prove view scenarios and escaping**
      Run: `npm ci --cache .npm-cache --ignore-scripts --no-audit --no-fund && npm run build && node --test dist/tests/view.test.js && printf 'PASS view\n'`
      Expected: PASS view
      Verification details: two view tests succeed and last stdout line is `PASS view`.

- [ ] **Step 5: Commit (orchestrator-performed; executor skips)**
      The orchestrator re-runs the gate and scope-checks the declared paths.
      Message: `feat: show the exact replay and provenance in accessible HTML`

---

### Task 6: Serve the loopback app and responsive styles

**Files:**
- Create: `src/server.ts`
- Create: `src/start.ts`
- Create: `assets/clinic.css`
- Test: `tests/http.test.ts`

**Depends on:** Task 1, Task 2, Task 4, Task 5
**Effort:** high
**Model tier:** top
**Provides:** `createClinicServer(options?: { request?: typeof fetch }): Server`, `npm start -> http://127.0.0.1:4173/`
**Requires:** `npm run build -> dist/`, `npm test -> compiled node:test suite`, `loadCapture(): Cohort`, `type SourceMode = "captured" | "live"`, `type SourceResult = { mode: "captured"; cohort: Cohort; fallbackReason?: "unavailable" | "sample-mismatch" } | { mode: "live"; cohort: Cohort }`, `loadReplaySource(mode: SourceMode, request?: typeof fetch): Promise<SourceResult>`, `renderPage(source: SourceResult, showReplay: boolean): string`

- [ ] **Step 1: Create `tests/http.test.ts`**
      On a fresh worker without the compiler first run `npm ci --cache .npm-cache --ignore-scripts --no-audit --no-fund`; `npm run build -> dist/`; `npm test -> compiled node:test suite`. Upstream: `loadCapture(): Cohort`; `type SourceMode = "captured" | "live"`; `type SourceResult = { mode: "captured"; cohort: Cohort; fallbackReason?: "unavailable" | "sample-mismatch" } | { mode: "live"; cohort: Cohort }`; `loadReplaySource(mode: SourceMode, request?: typeof fetch): Promise<SourceResult>`; `renderPage(source: SourceResult, showReplay: boolean): string`.
      ```ts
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
          assert.match(compared, /27441228953956353/);
          assert.match(compared, /27441228953956354/);
          assert.match(compared, /id="comparison"/);
          const css = await next("/clinic.css");
          assert.match(css.headers.get("content-type") ?? "", /text\/css/);
          assert.match(await css.text(), /@media/);
          for (const path of [
            "/?view=replay&cursor=1", "/?view=replay&view=replay&source=live",
            "/?source=live", "/?view=replay&source=captured", "/?source=live&view=other",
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
                await writeFile(join(root, "assets", "cursor-clinic-source.json"), "{}");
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
      ```

- [ ] **Step 2: Confirm no server exists yet**
      Run: `npm run build`
      Expected: FAIL — TS2307 for ../src/server.js.

- [ ] **Step 3: Create `src/server.ts`**
      Upstream: `type SourceMode = "captured" | "live"`, `type SourceResult = { mode: "captured"; cohort: Cohort; fallbackReason?: "unavailable" | "sample-mismatch" } | { mode: "live"; cohort: Cohort }`, `loadReplaySource(mode: SourceMode, request?: typeof fetch): Promise<SourceResult>`, `renderPage(source: SourceResult, showReplay: boolean): string`.
      ```ts
      import { readFile } from "node:fs/promises";
      import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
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
        let compare = false;
        let mode: SourceMode = "captured";
        if (query.size) {
          if (query.size === 1 && query.get("view") === "replay") compare = true;
          else if (query.size === 2 && query.get("view") === "replay" && query.get("source") === "live") {
            compare = true;
            mode = "live";
          } else return send(res, 400, "Unsupported comparison parameters.");
        }
        const source = await loadReplaySource(mode, request);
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
      ```

- [ ] **Step 4: Create `src/start.ts`**
      Local launcher consumes `createClinicServer(options?: { request?: typeof fetch }): Server`.
      ```ts
      import { createClinicServer } from "./server.js";

      const server = createClinicServer();
      server.on("error", () => {
        console.error("Cursor Clinic could not bind to 127.0.0.1:4173.");
        process.exitCode = 1;
      });
      server.listen(4173, "127.0.0.1", () => console.log("Cursor Clinic: http://127.0.0.1:4173/"));
      ```

- [ ] **Step 5: Create `assets/clinic.css`**
      ```css
      :root {
        color-scheme: light;
        background: #e9f0f5;
        color: #17324b;
        font-family: system-ui, sans-serif;
        line-height: 1.5;
      }
      * { box-sizing: border-box; }
      body { margin: 0; }
      main { width: min(100% - 2rem, 74rem); margin: 1.5rem auto; }
      header, section, footer { background: #fff; padding: clamp(.85rem, 2vw, 1.5rem); margin-bottom: 1rem; border-radius: .75rem; }
      h1, h2, h3, p { margin: 0 0 .7rem; }
      h1 { font-size: clamp(2rem, 6vw, 3rem); line-height: 1.05; }
      .eyebrow { font-size: .78rem; font-weight: 750; letter-spacing: .09em; color: #365b77; }
      .provenance, .marker { font-weight: 750; color: #143d37; background: #ddf3eb; border-radius: .3rem; padding: .15rem .4rem; }
      .provenance { display: inline-block; }
      .marker { display: block; margin-top: .3rem; width: fit-content; }
      .result { background: #eaf1ff; padding: .75rem; border-left: .25rem solid #284f90; }
      .cursors, .branches { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .8rem; }
      .cursors div, .branches article { min-width: 0; border: 1px solid #a3b7c7; padding: .65rem; border-radius: .45rem; }
      dt { font-weight: 700; }
      dd { margin-inline-start: 0; }
      code { overflow-wrap: anywhere; font-size: .93em; }
      button { background: #194d86; color: #fff; border: 0; border-radius: .4rem; font: inherit; font-weight: 750; padding: .55rem 1rem; cursor: pointer; }
      form { margin: .85rem 0; }
      a { color: #174d88; text-underline-offset: .15em; overflow-wrap: anywhere; }
      :focus-visible, #comparison:focus { outline: .2rem solid #aa4110; outline-offset: .2rem; }
      table { border-collapse: collapse; table-layout: fixed; width: 100%; margin-bottom: .75rem; }
      caption { text-align: left; font-weight: 750; margin-bottom: .25rem; }
      th, td { border-bottom: 1px solid #d4dee7; text-align: left; vertical-align: top; padding: .35rem; overflow-wrap: anywhere; }
      thead { background: #f0f4f8; }
      th:first-child { width: 32%; }
      td:nth-child(2), th:nth-child(2) { width: 22%; }
      .sources, .actions { margin: .7rem 0; }
      #comparison { scroll-margin-top: .5rem; }
      @media (max-width: 48rem) {
        main { width: calc(100% - 1rem); margin-top: .5rem; }
        .branches, .cursors { grid-template-columns: minmax(0, 1fr); }
        th, td { padding: .25rem; }
      }
      ```

- [ ] **Step 6: Prove real local HTTP and all deterministic scenarios**
      Run: `npm ci --cache .npm-cache --ignore-scripts --no-audit --no-fund && npm test && printf 'PASS HTTP\n'`
      Expected: PASS HTTP
      Verification details: fifteen deterministic tests pass (tooling 1 + capture 2 + replay 2 + source 5 + view 2 + HTTP 3); HTTP results include the missing/invalid fixture case; last stdout line `PASS HTTP`.

- [ ] **Step 7: Commit (orchestrator-performed; executor skips)**
      The orchestrator re-runs the gate and scope-checks the declared paths.
      Message: `feat: run the Cursor Clinic locally with accessible responsive styling`

---

### Task 7: Prove the built money shot with a real keyboard and browser

**Files:**
- Create: `scripts/browser-proof.mjs`
- Create: `docs/evidence/browser/cursor-clinic-before.png`
- Create: `docs/evidence/browser/cursor-clinic-compare.png`
- Create: `docs/evidence/browser/cursor-clinic-narrow.png`
- Create: `docs/evidence/browser/receipt.json`

**Depends on:** Task 1, Task 6
**Effort:** medium
**Provides:** `node scripts/browser-proof.mjs -> built desktop and mobile capture receipt`
**Requires:** `npm run build -> dist/`, `npm start -> http://127.0.0.1:4173/`

- [ ] **Step 1: Confirm browser acceptance is missing**
      Run: `node scripts/browser-proof.mjs`
      Expected: FAIL — MODULE_NOT_FOUND for scripts/browser-proof.mjs.

- [ ] **Step 2: Create `scripts/browser-proof.mjs`**
      Upstream interfaces: `npm run build -> dist/`; `npm start -> http://127.0.0.1:4173/` invokes `node dist/src/start.js`, which prints `Cursor Clinic: http://127.0.0.1:4173/` only after binding. The QA script starts that exact built entrypoint and takes screenshots only from real Chromium on loopback. Its four declared evidence paths are generated outputs, all from this gate; never pre-create substitutes. Keep them in the passing task commit with the script so the lead and closing pass can verify the comparison image after the worktree is discarded.
      ```js
      import assert from "node:assert/strict";
      import { spawn } from "node:child_process";
      import { createHash } from "node:crypto";
      import { once } from "node:events";
      import { mkdir, readFile, writeFile } from "node:fs/promises";
      import { createRequire } from "node:module";
      import { tmpdir } from "node:os";
      import { isAbsolute, join, sep } from "node:path";

      const root = process.env.QA_ROOT;
      assert.ok(root && isAbsolute(root), "QA_ROOT must be the prepared isolated tool directory");
      assert.equal(tmpdir(), join(root, "browser-tmp"), "use the isolated QA process TMPDIR");
      const qa = createRequire(join(root, "package.json"));
      for (const [name, version] of [
        ["playwright-core", "1.56.1"], ["@sparticuz/chromium", "141.0.0"]
      ]) {
        const pkg = JSON.parse(await readFile(join(root, "node_modules", name, "package.json"), "utf8"));
        assert.equal(pkg.version, version);
      }
      const chrome = qa("@sparticuz/chromium");
      const { chromium } = qa("playwright-core");
      const executablePath = await chrome.executablePath();
      assert.ok(executablePath.startsWith(tmpdir() + sep), "refuse cached/shared Chromium");

      const app = spawn(process.execPath, ["dist/src/start.js"], { stdio: ["ignore", "pipe", "pipe"] });
      const base = "http://127.0.0.1:4173";
      const readyText = "Cursor Clinic: " + base + "/";
      const ready = new Promise((resolve, reject) => {
        let output = "";
        const timer = setTimeout(() => reject(new Error("local launcher did not become ready")), 5_000);
        const finish = (fn, value) => { clearTimeout(timer); fn(value); };
        app.once("error", (error) => finish(reject, error));
        app.once("exit", (status) => finish(reject, new Error("launcher exited before readiness: " + status)));
        app.stdout.on("data", (chunk) => {
          output += chunk.toString();
          if (output.includes(readyText)) finish(resolve);
        });
        app.stderr.resume();
      });
      const evidence = "docs/evidence/browser";
      const shots = [
        { name: "cursor-clinic-before.png", width: 1280, height: 900 },
        { name: "cursor-clinic-compare.png", width: 1280, height: 900 },
        { name: "cursor-clinic-narrow.png", width: 360, height: 780 }
      ];
      let browser;
      try {
        await ready;
        browser = await chromium.launch({ executablePath, args: chrome.args });
        assert.match(browser.version(), /^141\./);
        console.log("Chromium version:", browser.version());
        const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
        const egress = [];
        const pageErrors = [];
        page.on("pageerror", (error) => pageErrors.push(error.message));
        await page.route("**/*", (route) => {
          if (new URL(route.request().url()).origin === base) return route.continue();
          egress.push(route.request().url());
          return route.abort();
        });
        const before = await page.goto(base + "/");
        assert.equal(before.status(), 200);
        assert.equal(await page.getByRole("heading", { name: "Cursor Clinic", exact: true }).count(), 1);
        assert.equal(await page.getByText("Captured Testnet responses", { exact: true }).isVisible(), true);
        assert.equal(await page.getByText("Simulated reader stopped after row 3.", { exact: true }).isVisible(), true);
        assert.equal(await page.getByRole("table", { name: "Initial window" }).getByRole("row").count(), 9);
        assert.equal(await page.locator("dd").nth(0).innerText(), "27441228953952257");
        assert.equal(await page.locator("dd").nth(1).innerText(), "27441228953956353");
        await mkdir(evidence, { recursive: true });
        await page.screenshot({ path: join(evidence, shots[0].name) });

        const resume = page.getByRole("button", { name: "Resume both" });
        await page.keyboard.press("Tab");
        assert.equal(await resume.evaluate((el) => el === document.activeElement), true);
        assert.equal(await resume.evaluate((el) => getComputedStyle(el).outlineStyle !== "none"), true);
        await Promise.all([
          page.waitForURL(base + "/?view=replay#comparison"),
          page.keyboard.press("Enter")
        ]);
        const comparison = page.locator("#comparison");
        assert.equal(await comparison.evaluate((el) => el === document.activeElement), true);
        assert.equal(await comparison.getByRole("heading", { name: "Compare the two resumes" }).isVisible(), true);
        assert.equal(await comparison.getByText("Captured Testnet responses", { exact: true }).isVisible(), true);
        assert.match(await comparison.locator("#result-summary").innerText(), /27441228953956353.*27441228953956354/);
        const older = page.locator("#older");
        const current = page.locator("#last-completed");
        const olderRows = older.locator("tbody tr");
        const currentRows = current.locator("tbody tr");
        assert.equal(await olderRows.count(), 8);
        assert.equal(await currentRows.count(), 8);
        assert.equal(await olderRows.first().getAttribute("data-operation"), "27441228953956353");
        assert.equal(await currentRows.first().getAttribute("data-operation"), "27441228953956354");
        assert.equal(await olderRows.first().getByText("Repeated · row 3", { exact: true }).isVisible(), true);
        assert.equal(await currentRows.first().getByText("Starts at row 4", { exact: true }).isVisible(), true);
        assert.equal(await comparison.getByText(/Repeated · row/).count(), 1);
        const tx = "https://horizon-testnet.stellar.org/transactions/9b71041103dca5b0d66144dd6f501a23dd8aeac865f37a904e78dcbe1b2942b5";
        assert.equal(await olderRows.first().getByRole("link").getAttribute("href"), tx);
        assert.equal(await currentRows.first().getByRole("link").getAttribute("href"), tx);
        const ledger = "https://horizon-testnet.stellar.org/ledgers/6389159/operations?cursor=";
        const query = "&include_failed=true&limit=8&order=asc";
        for (const [label, cursor] of [
          ["Initial Horizon request", ""], ["Older-resume Horizon request", "27441228953952257"],
          ["Last-completed-resume Horizon request", "27441228953956353"]
        ]) {
          assert.equal(await comparison.getByRole("link", { name: label }).getAttribute("href"), ledger + cursor + query);
        }
        const left = await older.boundingBox();
        const right = await current.boundingBox();
        assert.ok(left && right && left.x + left.width < right.x && Math.abs(left.y - right.y) <= 1);
        await page.screenshot({ path: join(evidence, shots[1].name) });

        await page.setViewportSize({ width: 360, height: 780 });
        const upper = await older.boundingBox();
        const lower = await current.boundingBox();
        assert.ok(upper && lower && upper.y + upper.height < lower.y && Math.abs(upper.x - lower.x) <= 1);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        assert.equal(await olderRows.first().locator("code").innerText(), "27441228953956353");
        assert.equal(await currentRows.first().locator("code").innerText(), "27441228953956354");
        await page.screenshot({ path: join(evidence, shots[2].name) });
        assert.deepEqual(pageErrors, []);
        assert.deepEqual(egress, []);
        const files = [];
        for (const { name, width, height } of shots) {
          const bytes = await readFile(join(evidence, name));
          assert.ok(bytes.length > 32, "screenshot must not be empty");
          assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
          assert.equal(bytes.subarray(12, 16).toString("ascii"), "IHDR");
          assert.equal(bytes.readUInt32BE(16), width);
          assert.equal(bytes.readUInt32BE(20), height);
          files.push({ name, width, height, sha256: createHash("sha256").update(bytes).digest("hex") });
        }
        await writeFile(join(evidence, "receipt.json"), JSON.stringify({
          chromium: browser.version(),
          source: "Captured Testnet responses",
          result: "27441228953956353 repeated; 27441228953956354 first after the last-completed save",
          files
        }, null, 2) + "\n");
        console.log("PASS browser");
      } finally {
        try { await browser?.close(); } finally {
          if (app.exitCode === null && app.signalCode === null && app.pid) {
            const exited = once(app, "exit");
            app.kill();
            await exited;
          }
        }
      }
      ```

- [ ] **Step 3: Run exact QA tooling and require the built browser proof**
      Use a fresh Linux private directory for both npm and Chromium; do not use the broken system Chromium wrapper or shared /tmp/chromium. Do not open the explicit live route for this deterministic proof.
      Run: `npm ci --cache .npm-cache --ignore-scripts --no-audit --no-fund && npm run build && qa_root=$(mktemp -d) && trap 'rm -rf -- "$qa_root"' EXIT && mkdir -m 700 "$qa_root/browser-tmp" && npm install --prefix "$qa_root" --cache "$qa_root/cache" --no-save --no-audit --no-fund --ignore-scripts --fetch-retries=0 --fetch-timeout=15000 playwright-core@1.56.1 @sparticuz/chromium@141.0.0 && QA_ROOT="$qa_root" TMPDIR="$qa_root/browser-tmp" node scripts/browser-proof.mjs`
      Expected: PASS browser
      Verification details: prints Chromium major 141 and last stdout line `PASS browser`; all three genuine PNGs are saved at the declared docs/evidence/browser paths and validated for PNG header/dimensions; receipt.json records browser, captured provenance, exact result and SHA-256 for all three images. If a real browser cannot run, this gate is not passed; report the failure rather than substituting HTML checks.

- [ ] **Step 4: Commit (orchestrator-performed; executor skips)**
      The orchestrator re-runs the gate and commits exactly the scoped script, three generated PNGs and receipt. Preserve the exact gate-generated evidence in the task commit (retain binary diffs in any patch transfer); no unverified or placeholder media.
      Message: `test: prove the money shot in isolated headless Chromium`

---

### Task 8: Record a separate actual live-attempt verdict

**Files:**
- Create: `scripts/live-proof.mjs`

**Depends on:** Task 1, Task 6
**Effort:** medium
**Provides:** `node scripts/live-proof.mjs -> observed live-or-capture-fallback receipt`
**Requires:** `npm run build -> dist/`, `createClinicServer(options?: { request?: typeof fetch }): Server`

- [ ] **Step 1: Confirm the evidence command does not exist**
      Run: `node scripts/live-proof.mjs`
      Expected: FAIL — MODULE_NOT_FOUND for scripts/live-proof.mjs.

- [ ] **Step 2: Create `scripts/live-proof.mjs`**
      Upstream: `npm run build -> dist/`, `createClinicServer(options?: { request?: typeof fetch }): Server`. Use the actual built server with no injected fetch; local evidence requests use a dedicated non-global direct Node HTTP agent for the fixed bound loopback address. Host-managed optional env proxy support remains available to the upstream Horizon fetches, not to this reader.
      ```js
      import assert from "node:assert/strict";
      import { once } from "node:events";
      import { Agent, get } from "node:http";
      import { createClinicServer } from "../dist/src/server.js";

      const server = createClinicServer();
      const ready = once(server, "listening");
      server.listen(0, "127.0.0.1");
      await ready;
      const address = server.address();
      assert.ok(address && typeof address === "object");
      const directAgent = new Agent({ keepAlive: false, proxyEnv: {} });

      function page(path) {
        return new Promise((resolve, reject) => {
          const request = get({ hostname: "127.0.0.1", port: address.port, path, agent: directAgent }, (response) => {
            let html = "";
            response.setEncoding("utf8");
            response.on("data", (chunk) => { html += chunk; });
            response.on("error", reject);
            response.on("end", () => resolve({ status: response.statusCode, html }));
          });
          request.setTimeout(14_000, () => request.destroy(new Error("proof request timeout")));
          request.on("error", reject);
        });
      }

      try {
        const before = await page("/?view=replay");
        assert.equal(before.status, 200);
        assert.match(before.html, /Captured Testnet responses/);
        const action = /href="([^"]+)">Try live Testnet<\/a>/.exec(before.html);
        assert.ok(action);
        const path = action[1].replaceAll("&amp;", "&").split("#", 1)[0];
        assert.equal(path, "/?view=replay&source=live");
        const start = performance.now();
        const after = await page(path);
        const elapsed = Math.round(performance.now() - start);
        assert.equal(after.status, 200);
        assert.equal((after.html.match(/<tr data-operation=/g) ?? []).length, 24);
        assert.match(after.html, /27441228953956353/);
        assert.match(after.html, /27441228953956354/);
        const isLive = after.html.includes("Live Testnet responses");
        const isCaptured = after.html.includes("Captured Testnet responses");
        assert.notEqual(isLive, isCaptured);
        if (isLive) {
          assert.doesNotMatch(after.html, /id="fallback-reason"/);
          console.log("LIVE: all three verified public Testnet responses matched the fixed sample (" + elapsed + " ms).");
        } else {
          const reason = /id="fallback-reason">([^<]+)<\/p>/.exec(after.html);
          assert.ok(reason);
          console.log("CAPTURE FALLBACK: " + reason[1] + " (" + elapsed + " ms); live proof not verified.");
        }
        console.log("PASS live-attempt receipt");
      } finally {
        directAgent.destroy();
        await new Promise((resolve) => server.close(resolve));
      }
      ```

- [ ] **Step 3: Observe the actual in-app live outcome, without making Horizon a deterministic-test dependency**
      Compatible hosts already configured for a standard HTTP proxy may opt into Node's native transport flag; keep normal TLS validation and never print values. Checking whether Node supports the flag prints neither proxy variables nor credentials. The read script makes only the captured request and the explicit live comparison request to the app; the app itself makes zero external reads for captured and at most three for live.
      Run: `npm ci --cache .npm-cache --ignore-scripts --no-audit --no-fund && npm run build && if node --help | grep -- '--use-env-proxy' >/dev/null; then node --use-env-proxy scripts/live-proof.mjs; else node scripts/live-proof.mjs; fi`
      Expected: PASS live-attempt receipt
      Verification details: real app prints exactly one outcome prefixed `LIVE:` or `CAPTURE FALLBACK:` and ends with `PASS live-attempt receipt`. The latter outcome is a recorded unavailable/mismatching live proof, never a live result. Preserve the outcome and elapsed time. Do not treat this as proof of event eligibility, an app-generated transaction or permission to publish.

- [ ] **Step 4: Commit (orchestrator-performed; executor skips)**
      The orchestrator re-runs the gate and scope-checks the declared paths.
      Message: `test: record actual in-app Testnet or honest capture fallback`

---

### Task 9: Write the judge-path README and verify its locked schema

**Files:**
- Modify: `README.md`

**Depends on:** Task 1, Task 6, Task 7, Task 8
**Effort:** medium
**Provides:** `README.md -> R1-web-app v1 + event-overlay`
**Requires:** `npm run build -> dist/`, `npm test -> compiled node:test suite`, `npm start -> http://127.0.0.1:4173/`, `node scripts/browser-proof.mjs -> built desktop and mobile capture receipt`, `node scripts/live-proof.mjs -> observed live-or-capture-fallback receipt`

- [ ] **Step 1: Check that the stub fails the concrete schema**
      Run: `node --input-type=module -e 'import {readFileSync} from "node:fs"; const lines=readFileSync("README.md","utf8").split(/\r?\n/); const stamp="<!-- readme-schema: R1-web-app v1 + event-overlay -->"; const want=["# Cursor Clinic","## Demo","## What it does","## Quickstart","## Built at Stellar Hacks: Full Orbit","## How it works","## Tech stack","## Run locally","## How to run","## License"]; const rows=[]; let fence=""; for (const line of lines) { const token=/^ {0,3}(\x60{3,}|~{3,})(.*)$/.exec(line); if(fence){if(token&&token[1][0]===fence[0]&&token[1].length>=fence.length&&!token[2].trim())fence="";continue;} if(token){fence=token[1];continue;} if(/^#{1,2} /.test(line))rows.push(line); } if(fence||lines[0]!==stamp||JSON.stringify(rows)!==JSON.stringify(want)){console.error("FAIL README schema");process.exitCode=1;}else console.log("PASS");'`
      Expected: FAIL — baseline stub prints `FAIL README schema` and exits 1.

- [ ] **Step 2: Replace `README.md` with the concrete R1-web-app v1 + event-overlay**
      Exact heading sequence: `# Cursor Clinic`, `## Demo`, `## What it does`, `## Quickstart`, `## Built at Stellar Hacks: Full Orbit`, `## How it works`, `## Tech stack`, `## Run locally`, `## How to run` (verbatim event overlay from the Details requirements), `## License`. Omit optional Contract addresses and Roadmap. Use `npm run build -> dist/`, `npm test -> compiled node:test suite`, `npm start -> http://127.0.0.1:4173/`, `node scripts/browser-proof.mjs -> built desktop and mobile capture receipt`, and `node scripts/live-proof.mjs -> observed live-or-capture-fallback receipt`. Do not invent an adoption claim, verified publication, host, license grant, eligibility or app-generated transaction. Preserve named pending assets literally for the authorized closing pass.
      ~~~~markdown
      <!-- readme-schema: R1-web-app v1 + event-overlay -->
      # Cursor Clinic

      Replay two saved positions on Stellar Testnet to see which previously handled operation returns after a restart.

      ## Demo

      The local demo opens with captured Testnet responses and a simulated stop after row 3. Choose **Resume both**. The older save repeats operation `27441228953956353`; the last-completed save starts with `27441228953956354`. Both rows are visible.

      TBD-post-build:verified comparison screenshot
      TBD-post-build:demo video URL

      ## What it does

      Cursor Clinic is an onboarding exercise for Stellar integration maintainers. It compares two saved cursors against one fixed window from closed Testnet ledger 6389159. The checkpoint choices are simulated; Horizon supplied the operation records. It explains a repeat by exact operation ID without dropping any returned rows. It is not a production incident tool or a guarantee about how to save checkpoints.

      ## Quickstart

      ```sh
      npm ci
      npm run build
      npm start
      ```

      Open [the local demo](http://127.0.0.1:4173/) and select **Resume both**. No network is needed for this interaction after installation and build.

      ## Built at Stellar Hacks: Full Orbit

      Open track, developer tooling. Solo builder with AI assistance. The event build is the local comparison application; the pre-existing public Testnet transactions below supplied the sample and were not generated by the project.

      ## How it works

      The simulated reader handled the first three rows. It compares saving after row 2 with saving after row 3. Only an ID already handled by the simulated reader is marked repeated. Rows 3 and 4 share a transaction hash but are separate operations. **Try live Testnet** makes three bounded, read-only Horizon requests; if any fails or differs from the fixed sample, the app shows its complete labeled capture instead.

      Source inputs: [initial](https://horizon-testnet.stellar.org/ledgers/6389159/operations?cursor=&include_failed=true&limit=8&order=asc), [older resume](https://horizon-testnet.stellar.org/ledgers/6389159/operations?cursor=27441228953952257&include_failed=true&limit=8&order=asc), [last-completed resume](https://horizon-testnet.stellar.org/ledgers/6389159/operations?cursor=27441228953956353&include_failed=true&limit=8&order=asc).

      Observed source transactions: [rows 3–4](https://horizon-testnet.stellar.org/transactions/9b71041103dca5b0d66144dd6f501a23dd8aeac865f37a904e78dcbe1b2942b5), [row 1](https://horizon-testnet.stellar.org/transactions/74d71e5b64495894134ecbe75d1b6ea0ba67e2a5f85e9cc72ac61a4147e4c09d), [row 2](https://horizon-testnet.stellar.org/transactions/f12a6673502e1c997684b672489ef7593eddfd2c22a8b29f53446aeffb81234a). Testnet history may expire or reset. The [capture](assets/cursor-clinic-source.json) is an exact projection of three earlier Horizon GETs, not a ledger inventory or a recording of a real restart.

      ## Tech stack

      Strict TypeScript, Node 22.12 or later, native HTTP and fetch, semantic HTML and local CSS. No runtime npm packages, wallets, Stellar SDK, hosted service or keys.

      ## Run locally

      Run `npm test` for deterministic fixture, source, view and local HTTP checks. After a build, `node scripts/live-proof.mjs` separately records an actual live or explicit captured-fallback outcome. No application environment variables are required. A compatible Node version can use its existing standard host proxy for live reads; do not copy proxy values or credentials into project files.

      ## How to run

      With Node 22.12 or later and npm, run `npm ci` followed by `npm run build` once. Start the demo with **`npm start`** and open [127.0.0.1:4173](http://127.0.0.1:4173/). Choose **Resume both**. For explicit live data, choose **Try live Testnet** on the comparison page and check which provenance label it reports.

      ## License

      No project license has been selected in this repository. No license grant or public release is claimed here; resolve licensing before any public event submission.
      ~~~~

- [ ] **Step 3: Verify exact case-sensitive stamp and top-level headings outside fences**
      Run: `node --input-type=module -e 'import {readFileSync} from "node:fs"; const lines=readFileSync("README.md","utf8").split(/\r?\n/); const stamp="<!-- readme-schema: R1-web-app v1 + event-overlay -->"; const want=["# Cursor Clinic","## Demo","## What it does","## Quickstart","## Built at Stellar Hacks: Full Orbit","## How it works","## Tech stack","## Run locally","## How to run","## License"]; const rows=[]; let fence=""; for (const line of lines) { const token=/^ {0,3}(\x60{3,}|~{3,})(.*)$/.exec(line); if(fence){if(token&&token[1][0]===fence[0]&&token[1].length>=fence.length&&!token[2].trim())fence="";continue;} if(token){fence=token[1];continue;} if(/^#{1,2} /.test(line))rows.push(line); } if(fence||lines[0]!==stamp||JSON.stringify(rows)!==JSON.stringify(want)){console.error("FAIL README schema");process.exitCode=1;}else console.log("PASS");'`
      Expected: PASS
      Verification details: the single schema gate prints `PASS` and exits 0.

- [ ] **Step 4: Commit (orchestrator-performed; executor skips)**
      The orchestrator re-runs the gate and scope-checks only README.md.
      Message: `docs: give judges the exact local run and source evidence`
