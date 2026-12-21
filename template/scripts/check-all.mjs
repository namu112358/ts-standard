import { spawnSync } from "node:child_process";

const steps = [
  "typecheck",
  "lint",
  "lint:arch",
  "lint:dup",
  "format:check",
  "lint:docs",
  "lint:md",
  "test",
];

/** @type {string[]} */
const failed = [];
for (const step of steps) {
  console.log(`\n=== ${step} ===`);
  const { status } = spawnSync("pnpm", ["run", step], { stdio: "inherit" });
  if (status !== 0) failed.push(`${step}（終了コード ${String(status)}）`);
}

console.log(failed.length > 0 ? `\n失敗: ${failed.join("、")}` : "\nすべて通った");
process.exit(failed.length > 0 ? 1 : 0);
