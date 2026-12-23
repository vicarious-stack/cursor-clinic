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
    "@types/node": "22.19.3", "playwright-core": "1.56.1", typescript: "5.9.3"
  });
  assert.equal("dependencies" in pkg, false);
  assert.equal(typeof import.meta.url, "string");
});
