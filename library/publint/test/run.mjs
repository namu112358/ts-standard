import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const check = fileURLToPath(new URL("../check.mjs", import.meta.url));
const fixtures = fileURLToPath(new URL("./fixtures/", import.meta.url));

const cases = [
  { dir: "ok", code: null },
  { dir: "ng-suggestion", code: "suggestion USE_TYPE" },
  { dir: "ng-error", code: "error FILE_DOES_NOT_EXIST" },
];

let bad = 0;
for (const { dir, code } of cases) {
  const work = mkdtempSync(join(tmpdir(), "ts-standard-publint-"));
  cpSync(join(fixtures, dir), work, { recursive: true });
  const run = spawnSync(process.execPath, [check], { cwd: work, encoding: "utf8" });
  rmSync(work, { recursive: true, force: true });
  const out = run.stdout + run.stderr;
  const passed = code === null ? run.status === 0 : run.status !== 0 && out.includes(code);
  if (!passed) bad++;
  const want = code ?? "指摘なし";
  console.log(`${passed ? "ok " : "NG "} ${dir}: ${want}（終了コード ${run.status}）`);
  if (!passed) console.log(out);
}

process.exit(bad ? 1 : 0);
