import { spawnSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL("./", import.meta.url));

function run(file) {
  const result = spawnSync(
    "npx",
    ["vitest", "run", "--config", "vitest.config.mjs", `fixtures/${file}`],
    {
      cwd: dir,
      encoding: "utf8",
      env: { ...process.env, CI: "" },
    },
  );
  return result.status;
}

const cases = [
  { file: "ng-only.test.mjs", pass: false },
  { file: "ok-isolated.test.mjs", pass: true },
];

let bad = 0;
for (const { file, pass } of cases) {
  const got = run(file) === 0;
  if (got !== pass) bad++;
  console.log(
    `${got === pass ? "ok " : "NG "} ${file}: ${got ? "通る" : "落ちる"}（期待 ${pass ? "通る" : "落ちる"}）`,
  );
}

const coverage = join(dir, "coverage");
rmSync(coverage, { recursive: true, force: true });
spawnSync(
  "npx",
  ["vitest", "run", "--config", "vitest.config.mjs", "--coverage", "fixtures/ok-isolated.test.mjs"],
  {
    cwd: dir,
    encoding: "utf8",
    env: { ...process.env, CI: "" },
  },
);
for (const file of ["coverage-final.json", "lcov.info"]) {
  const got = existsSync(join(coverage, file));
  if (!got) bad++;
  console.log(`${got ? "ok " : "NG "} coverage/${file}: ${got ? "ある" : "無い"}（期待 ある）`);
}
rmSync(coverage, { recursive: true, force: true });

process.exit(bad ? 1 : 0);
