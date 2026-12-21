#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const LOCAL_ONLY_NOISE = new Set(["unused_index"]);
const CHECKED = ["security", "performance"];

const supabase = join(process.cwd(), "node_modules", ".bin", "supabase");
const run = spawnSync(
  supabase,
  [
    "issues",
    "--severity",
    "info",
    "--fail-on",
    "none",
    "--output-format",
    "json",
    ...process.argv.slice(2),
  ],
  { encoding: "utf8" },
);
if (run.status !== 0) {
  process.stderr.write(run.stderr);
  process.stdout.write(run.stdout);
  process.exit(run.status ?? 1);
}

const result = JSON.parse(run.stdout);
const incomplete = result.checks.filter(
  (check) => CHECKED.includes(check.type) && check.status !== "complete",
);
const findings = result.issues.filter((issue) => !LOCAL_ONLY_NOISE.has(issue.id));

for (const check of incomplete) {
  console.log(`${check.type}: 検査を終えられなかった（${check.status}）`);
}
for (const issue of findings) {
  for (const affected of issue.affected) {
    console.log(`${issue.severity} ${issue.id}: ${affected.detail}`);
  }
  console.log(`  ${issue.docs_url}`);
}
process.exit(incomplete.length + findings.length > 0 ? 1 : 0);
