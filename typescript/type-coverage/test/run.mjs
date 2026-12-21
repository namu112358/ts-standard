import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const check = join(root, "typescript", "type-coverage", "check.mjs");
const fixtures = fileURLToPath(new URL("./fixtures/", import.meta.url));

const cases = [
  { file: "ok.ts", place: null },
  { file: "ng-any.ts", place: "ng-any.ts:1:27" },
  { file: "ng-non-null.ts", place: "ng-non-null.ts:1:63" },
  { file: "ng-nested-any.ts", place: "ng-nested-any.ts:1:23" },
];

const makeProject = (file) => {
  const dir = mkdtempSync(join(tmpdir(), "ts-standard-type-coverage-"));
  writeFileSync(
    join(dir, "tsconfig.json"),
    JSON.stringify({
      extends: join(root, "typescript", "tsconfig.json"),
      compilerOptions: { module: "nodenext", target: "es2024" },
      include: ["src"],
    }),
  );
  mkdirSync(join(dir, "src"));
  cpSync(join(fixtures, file), join(dir, "src", file));
  symlinkSync(join(root, "node_modules"), join(dir, "node_modules"));
  return dir;
};

let bad = 0;
for (const { file, place } of cases) {
  const dir = makeProject(file);
  const run = spawnSync(process.execPath, [check], { cwd: dir, encoding: "utf8" });
  rmSync(dir, { recursive: true, force: true });
  const out = run.stdout + run.stderr;
  const passed = place === null ? run.status === 0 : run.status !== 0 && out.includes(place);
  if (!passed) bad++;
  const want = place ?? "100%";
  console.log(`${passed ? "ok " : "NG "} ${file}: ${want}（終了コード ${run.status}）`);
  if (!passed) console.log(out);
}

process.exit(bad ? 1 : 0);
