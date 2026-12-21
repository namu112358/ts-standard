#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const sherif = join(process.cwd(), "node_modules", ".bin", "sherif");

const run = spawnSync(sherif, ["--fail-on-warnings", ...process.argv.slice(2)], {
  stdio: "inherit",
});
process.exit(run.status ?? 1);
