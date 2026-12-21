import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL("./fixtures/", import.meta.url));

function count(file, config, rule) {
  const run = spawnSync("npx", ["oxlint", "-c", config, "--format", "unix", file], {
    cwd: dir,
    encoding: "utf8",
  });
  return run.stdout.split("\n").filter((line) => line.includes(rule)).length;
}

function expect(label, got, want) {
  console.log(`${got === want ? "ok " : "NG "} ${label}: ${got}（期待 ${want}）`);
  return got === want ? 0 : 1;
}

let bad = 0;
for (const file of readdirSync(dir).sort()) {
  const ng = file.match(/^ng-comments-(\d+)\.ts$/);
  const ok = file.match(/^ok-comments.*\.ts$/);
  if (!ng && !ok) continue;
  const want = ng ? Number(ng[1]) : 0;
  const got = count(file, "../oxlintrc.json", "check-presets(no-comments)");
  bad += expect(`${file} no-comments`, got, want);
}

const blank = "ng-size-blank-lines.ts";
const got = count(blank, "../../base.json", "(max-lines-per-function)");
bad += expect(`${blank} 空行も数える max-lines-per-function`, got, 1);

const standard = "ng-standard.ts";
const run = spawnSync(
  "npx",
  ["oxlint", "--type-aware", "-c", "../../base.json", "--format", "unix", standard],
  { cwd: dir, encoding: "utf8" },
);
const standardRules = [
  "eslint(no-var)",
  "eslint(prefer-const)",
  "typescript(only-throw-error)",
  "typescript(restrict-plus-operands)",
  "typescript(require-await)",
  "typescript(no-unsafe-assignment)",
  "typescript(no-unsafe-member-access)",
  "typescript(no-unsafe-return)",
];
for (const rule of standardRules) {
  const found = run.stdout.split("\n").filter((line) => line.includes(rule)).length;
  bad += expect(`${standard} ${rule}`, found, 1);
}

process.exit(bad ? 1 : 0);
