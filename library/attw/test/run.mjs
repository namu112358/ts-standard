import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const check = join(root, "library", "attw", "check.mjs");
const fixtures = fileURLToPath(new URL("./fixtures/", import.meta.url));

const cases = [
  { dir: "ok", problem: null },
  { dir: "ng-false-cjs", problem: "FalseCJS" },
  { dir: "ng-esm-only", problem: "CJSResolvesToESM" },
];

let bad = 0;
for (const { dir, problem } of cases) {
  const work = mkdtempSync(join(tmpdir(), "ts-standard-attw-"));
  cpSync(join(fixtures, dir), work, { recursive: true });
  symlinkSync(join(root, "node_modules"), join(work, "node_modules"));
  const run = spawnSync(process.execPath, [check, "--format", "ascii", "--no-color"], {
    cwd: work,
    encoding: "utf8",
  });
  rmSync(work, { recursive: true, force: true });
  const out = run.stdout + run.stderr;
  const passed = problem === null ? run.status === 0 : run.status !== 0 && out.includes(problem);
  if (!passed) bad++;
  const want = problem ?? "指摘なし";
  console.log(`${passed ? "ok " : "NG "} ${dir}: ${want}（終了コード ${run.status}）`);
  if (!passed) console.log(out);
}

process.exit(bad ? 1 : 0);
