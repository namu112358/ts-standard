#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const typeCoverage = join(process.cwd(), "node_modules", ".bin", "type-coverage");

const run = spawnSync(
  typeCoverage,
  [
    "--strict",
    "--at-least",
    "100",
    "--detail",
    "--show-relative-path",
    "--report-unused-ignore",
    ...process.argv.slice(2),
  ],
  { stdio: "inherit" },
);
process.exit(run.status ?? 1);
