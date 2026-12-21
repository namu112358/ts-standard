import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    framework: { type: "string", default: "next" },
    supabase: { type: "boolean", default: false },
    keep: { type: "boolean", default: false },
  },
});

const root = join(import.meta.dirname, "..");
const out = mkdtempSync(join(tmpdir(), "ts-standard-"));
const env = { ...process.env, LEFTHOOK: "0" };
const PACKAGE = "textlint-rule-preset-ts-standard";

/** @param {string} command @param {string[]} args @param {string} cwd */
function run(command, args, cwd) {
  console.log(`\n$ ${command} ${args.join(" ")}`);
  const { status } = spawnSync(command, args, { cwd, env, stdio: "inherit" });
  if (status !== 0) {
    console.error(`失敗: ${command} ${args.join(" ")}（終了コード ${String(status)}）`);
    process.exit(1);
  }
}

/** @param {string} cwd */
function gitStatus(cwd) {
  return spawnSync("git", ["status", "--porcelain"], { cwd, encoding: "utf8" }).stdout.trim();
}

/**
 * 作ったリポジトリの共有の設定を、npm に出した版でなく、このリポジトリの作業中の中身に向ける。npm に出したときと同じく、共有の設定の依存も入る。
 * @param {string} dir
 */
function usePackageUnderTest(dir) {
  const file = join(dir, "package.json");
  const pkg = JSON.parse(readFileSync(file, "utf8"));
  pkg.devDependencies[PACKAGE] = `file:${root}`;
  writeFileSync(file, `${JSON.stringify(pkg, undefined, 2)}\n`);
}

const data = [
  `project_name=sample-${values.framework}`,
  `framework=${values.framework}`,
  `use_supabase=${String(values.supabase)}`,
];

run(
  "copier",
  [
    "copy",
    "--defaults",
    "--quiet",
    "--vcs-ref",
    "HEAD",
    ...data.flatMap((d) => ["--data", d]),
    root,
    out,
  ],
  root,
);
run("git", ["init", "--quiet", "--initial-branch", "main"], out);
usePackageUnderTest(out);
run("pnpm", ["install"], out);
run("pnpm", ["run", "check"], out);

run("git", ["add", "--all"], out);
run(
  "git",
  ["-c", "user.name=test", "-c", "user.email=test@example.com", "commit", "--quiet", "-m", "copy"],
  out,
);
run("copier", ["update", "--defaults", "--quiet", "--vcs-ref", "HEAD"], out);
const changed = gitStatus(out);
if (changed !== "") {
  console.error(`失敗: 同じ版への copier update で差分が出た\n${changed}`);
  process.exit(1);
}

if (!values.keep) rmSync(out, { recursive: true, force: true });
console.log(`\n通った: ${data.join(" ")}`);
