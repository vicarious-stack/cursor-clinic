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
