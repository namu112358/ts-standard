import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const fixtures = fileURLToPath(new URL("./fixtures/", import.meta.url));
const bin = fileURLToPath(new URL("../../../node_modules/.bin/knip", import.meta.url));

function passes(name) {
  const result = spawnSync(bin, ["--no-progress"], { cwd: fixtures + name, encoding: "utf8" });
  return result.status === 0;
}

let bad = 0;
for (const name of readdirSync(fixtures).sort()) {
  const want = name.startsWith("ok");
  const got = passes(name);
  if (got !== want) bad++;
  console.log(
    `${got === want ? "ok " : "NG "} ${name}: ${got ? "通る" : "落ちる"}（期待 ${want ? "通る" : "落ちる"}）`,
  );
}

process.exit(bad ? 1 : 0);
