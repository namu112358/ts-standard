#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const reactDoctor = join(process.cwd(), "node_modules", ".bin", "react-doctor");

const run = spawnSync(reactDoctor, ["--no-telemetry", "--yes", ...process.argv.slice(2)], {
  stdio: "inherit",
});
process.exit(run.status ?? 1);
