#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { publint } from "publint";
import { formatMessage } from "publint/utils";

const pkgDir = resolve(process.argv[2] ?? ".");
const pkg = JSON.parse(readFileSync(join(pkgDir, "package.json"), "utf8"));
const { messages } = await publint({ pkgDir, level: "suggestion", strict: true });

for (const message of messages) {
  console.log(`${message.type} ${message.code}: ${formatMessage(message, pkg, { color: false })}`);
}
process.exit(messages.length > 0 ? 1 : 0);
