import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const bin = join(root, "node_modules", ".bin", "fallow");

const base = {
  "package.json":
    '{ "name": "audit-fixture", "type": "module", "private": true, "main": "src/index.js" }\n',
  ".fallowrc.json": '{ "extends": "npm:@namu112358/ts-standard/typescript/fallow.json" }\n',
  ".gitignore": "node_modules\n",
  "src/index.js":
    "export function total(items) {\n  let sum = 0;\n  for (const item of items) sum += item.price * item.count;\n  return sum;\n}\n",
};

const report = (name) =>
  `export function ${name}(rows) {\n  const lines = [];\n  for (const row of rows) {\n    const label = row.name.trim().toUpperCase();\n    const amount = row.price * row.count;\n    lines.push(label + ": " + amount.toFixed(2));\n  }\n  return lines.join(",");\n}\n`;

const cases = [
  {
    name: "ok-clean",
    pass: true,
    files: { "src/index.js": `${base["src/index.js"]}export const empty = () => total([]);\n` },
  },
  {
    name: "ng-clone",
    pass: false,
    files: {
      "src/a.js": report("reportA"),
      "src/b.js": report("reportB"),
      "src/index.js": `${base["src/index.js"]}import { reportA } from "./a.js";\nimport { reportB } from "./b.js";\nexport const both = (rows) => reportA(rows) + reportB(rows);\n`,
    },
  },
  {
    name: "ng-suppression",
    pass: false,
    files: {
      "src/index.js": `${base["src/index.js"]}// fallow-ignore-next-line unused-exports\nexport const unusedThing = 1;\n`,
    },
  },
];

function git(dir, args) {
  spawnSync("git", ["-c", "user.name=fixture", "-c", "user.email=fixture@example.com", ...args], {
    cwd: dir,
  });
}

function write(dir, files) {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(dir, path, ".."), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
}

function auditPasses(files) {
  const dir = mkdtempSync(join(tmpdir(), "fallow-audit-"));
  git(dir, ["init", "-q", "-b", "main"]);
  write(dir, base);
  mkdirSync(join(dir, "node_modules", "@namu112358"), { recursive: true });
  symlinkSync(root, join(dir, "node_modules", "@namu112358", "ts-standard"));
  git(dir, ["add", "-A"]);
  git(dir, ["commit", "-q", "-m", "base"]);
  write(dir, files);
  git(dir, ["add", "-A"]);
  git(dir, ["commit", "-q", "-m", "change"]);
  return spawnSync(bin, ["audit", "--base", "HEAD~1"], { cwd: dir, encoding: "utf8" }).status === 0;
}

let bad = 0;
for (const { name, pass, files } of cases) {
  const got = auditPasses(files);
  if (got !== pass) bad++;
  console.log(
    `${got === pass ? "ok " : "NG "} audit ${name}: ${got ? "通る" : "落ちる"}（期待 ${pass ? "通る" : "落ちる"}）`,
  );
}

process.exit(bad ? 1 : 0);
