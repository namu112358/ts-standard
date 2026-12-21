import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { resetAndApply, supabaseWorkdir } from "../../test/db.mjs";

const workdir = supabaseWorkdir();
const check = fileURLToPath(new URL("../check.mjs", import.meta.url));
const fixture = (name) => fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));

const cases = [
  { file: "ok.sql", pass: true },
  { file: "ng-warning.sql", pass: false },
  { file: "ng-error.sql", pass: false },
];

let bad = 0;
for (const { file, pass } of cases) {
  const applyError = resetAndApply(fixture(file));
  if (applyError) {
    console.log(`NG  ${file}: SQL を流せなかった\n${applyError}`);
    bad++;
    continue;
  }
  const run = spawnSync("node", [check, "--workdir", workdir], { encoding: "utf8" });
  const ok = (run.status === 0) === pass;
  if (!ok) bad++;
  console.log(
    `${ok ? "ok " : "NG "} ${file}: ${run.status === 0 ? "通る" : "落ちる"}（期待 ${pass ? "通る" : "落ちる"}）`,
  );
  if (!ok) console.log(run.stdout + run.stderr);
}

process.exit(bad ? 1 : 0);
