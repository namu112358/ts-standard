#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const attw = join(process.cwd(), "node_modules", ".bin", "attw");

const run = spawnSync(attw, ["--pack", ".", "--profile", "strict", ...process.argv.slice(2)], {
  stdio: "inherit",
});
process.exit(run.status ?? 1);
