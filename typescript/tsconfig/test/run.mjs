import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const project = fileURLToPath(new URL("./fixtures/tsconfig.json", import.meta.url));
const run = spawnSync("npx", ["tsc", "-p", project, "--pretty", "false"], { encoding: "utf8" });
const errors = run.stdout
  .split("\n")
  .map((line) => line.match(/([a-z]+\.ts)\(\d+,\d+\): error (TS\d+)/))
  .filter(Boolean);

const expected = {
  TS4114: "noImplicitOverride",
  TS2375: "exactOptionalPropertyTypes",
  TS6133: "noUnusedLocals・noUnusedParameters",
  TS7029: "noFallthroughCasesInSwitch",
  TS4111: "noPropertyAccessFromIndexSignature",
  TS7027: "allowUnreachableCode",
  TS7028: "allowUnusedLabels",
  TS7030: "noImplicitReturns",
};

let bad = 0;
for (const [code, option] of Object.entries(expected)) {
  const found = errors.some(([, file, got]) => file === "ng.ts" && got === code);
  console.log(`${found ? "ok " : "NG "} ng.ts ${option}（${code}）`);
  if (!found) bad += 1;
}
const okErrors = errors.filter(([, file]) => file === "ok.ts").length;
console.log(`${okErrors === 0 ? "ok " : "NG "} ok.ts 誤りなし: ${okErrors}`);
if (okErrors !== 0) bad += 1;

process.exit(bad ? 1 : 0);
