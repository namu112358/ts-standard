import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL("./fixtures/strict-boolean/", import.meta.url));
const run = spawnSync(
  "npx",
  ["oxlint", "--type-aware", "-c", "../../../base.json", "--format", "unix", "conditions.ts"],
  { cwd: dir, encoding: "utf8" },
);
const lines = run.stdout
  .split("\n")
  .filter((line) => line.includes("typescript(strict-boolean-expressions)"))
  .map((line) => Number(line.split(":")[1]));
const want = [2, 9, 16];
const ok = JSON.stringify(lines) === JSON.stringify(want);
console.log(
  `${ok ? "ok " : "NG "} strict-boolean-expressions の行: ${lines.join(",")}（期待 ${want.join(",")}）`,
);
process.exit(ok ? 0 : 1);
