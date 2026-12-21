#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const args = process.argv.slice(2);
const namesSchema = args.some(
  (arg) => arg === "--schema" || arg === "-s" || arg.startsWith("--schema="),
);
const schema = namesSchema ? [] : ["--schema", "public"];
const supabase = join(process.cwd(), "node_modules", ".bin", "supabase");

const run = spawnSync(
  supabase,
  ["db", "lint", "--level", "warning", "--fail-on", "warning", ...schema, ...args],
  { stdio: "inherit" },
);
process.exit(run.status ?? 1);
