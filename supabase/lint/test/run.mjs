import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const workdir = process.env.SUPABASE_WORKDIR;
if (!workdir) {
  console.error("SUPABASE_WORKDIR に、Supabase を起こしたディレクトリを渡す。");
  process.exit(1);
}
const dbUrl =
  process.env.SUPABASE_DB_URL ?? "postgresql://postgres:postgres@127.0.0.1:54322/postgres";
const check = fileURLToPath(new URL("../check.mjs", import.meta.url));
const reset = fileURLToPath(new URL("../../test/reset.sql", import.meta.url));
const fixture = (name) => fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));

const cases = [
  { file: "ok.sql", pass: true },
  { file: "ng-warning.sql", pass: false },
  { file: "ng-error.sql", pass: false },
];

let bad = 0;
for (const { file, pass } of cases) {
  const apply = spawnSync(
    "psql",
    [dbUrl, "-q", "-v", "ON_ERROR_STOP=1", "-f", reset, "-f", fixture(file)],
    { encoding: "utf8" },
  );
  if (apply.status !== 0) {
    console.log(`NG  ${file}: SQL を流せなかった\n${apply.stderr}`);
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
