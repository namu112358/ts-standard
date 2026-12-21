import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { resetAndApply, supabaseWorkdir } from "../../test/db.mjs";

const workdir = supabaseWorkdir();
const check = fileURLToPath(new URL("../check.mjs", import.meta.url));
const fixture = (name) => fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));

const cases = [
  { file: "ok.sql", finding: null },
  { file: "ng-rls-disabled.sql", finding: "rls_disabled_in_public" },
  { file: "ng-no-policy.sql", finding: "rls_enabled_no_policy" },
  { file: "ng-unindexed-fk.sql", finding: "unindexed_foreign_keys" },
];

let bad = 0;
for (const { file, finding } of cases) {
  const applyError = resetAndApply(fixture(file));
  if (applyError) {
    console.log(`NG  ${file}: SQL を流せなかった\n${applyError}`);
    bad++;
    continue;
  }
  const run = spawnSync("node", [check, "--workdir", workdir], { encoding: "utf8" });
  const out = run.stdout + run.stderr;
  const ok = finding === null ? run.status === 0 : run.status !== 0 && out.includes(finding);
  if (!ok) bad++;
  console.log(
    `${ok ? "ok " : "NG "} ${file}: ${finding ?? "指摘なし"}（終了コード ${run.status}）`,
  );
  if (!ok) console.log(out);
}

process.exit(bad ? 1 : 0);
