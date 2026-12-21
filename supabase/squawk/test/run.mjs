import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const bin = join(process.cwd(), "node_modules", ".bin", "squawk");
const config = fileURLToPath(new URL("../squawk.toml", import.meta.url));
const fixtures = fileURLToPath(new URL("./fixtures/", import.meta.url));

const cases = [
  { file: "ok.sql", rule: null },
  { file: "ng-index.sql", rule: "require-concurrent-index-creation" },
  { file: "ng-concurrently.sql", rule: "ban-concurrent-index-creation-in-transaction" },
];

let bad = 0;
for (const { file, rule } of cases) {
  const run = spawnSync(bin, ["--config", config, "--reporter", "gcc", join(fixtures, file)], {
    encoding: "utf8",
  });
  const out = run.stdout + run.stderr;
  const passed = rule === null ? run.status === 0 : run.status !== 0 && out.includes(rule);
  if (!passed) bad++;
  const want = rule ?? "違反なし";
  console.log(`${passed ? "ok " : "NG "} ${file}: ${want}（終了コード ${run.status}）`);
  if (!passed) console.log(out);
}

process.exit(bad ? 1 : 0);
