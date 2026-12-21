import { spawnSync } from "node:child_process";
import { parseArgs } from "node:util";

const STANDARD = "namu112358/ts-standard";

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { json: { type: "boolean", default: false } },
});

if (positionals.length === 0) {
  console.error("使い方: node scripts/audit.mjs <owner/repo> [<owner/repo> ...] [--json]");
  process.exit(2);
}

/** @param {string} path @returns {unknown} */
function api(path) {
  const { status, stdout } = spawnSync("gh", ["api", path], { encoding: "utf8" });
  if (status !== 0) return undefined;
  return JSON.parse(stdout);
}

/** @param {string} repo @returns {string | undefined} */
function templateVersion(repo) {
  const file = /** @type {{ content?: string } | undefined} */ (
    api(`repos/${repo}/contents/.copier-answers.yml`)
  );
  if (file?.content === undefined) return undefined;
  const text = Buffer.from(file.content, "base64").toString("utf8");
  return /^_commit:\s*['"]?([^'"\s]+)/mu.exec(text)?.[1];
}

/** @param {string} repo */
function mainRules(repo) {
  const rules =
    /** @type {{ type: string, parameters?: Record<string, unknown> }[] | undefined} */ (
      api(`repos/${repo}/rules/branches/main`)
    );
  const list = rules ?? [];
  const types = new Set(list.map((r) => r.type));
  const contexts = list
    .filter((r) => r.type === "required_status_checks")
    .flatMap(
      (r) => /** @type {{ context: string }[]} */ (r.parameters?.["required_status_checks"] ?? []),
    )
    .map((c) => c.context);
  return { types, contexts };
}

const latest = /** @type {{ tag_name?: string } | undefined} */ (
  api(`repos/${STANDARD}/releases/latest`)
)?.tag_name;

/** @type {{ repo: string, problems: string[] }[]} */
const results = positionals.map((repo) => {
  /** @type {string[]} */
  const problems = [];
  const version = templateVersion(repo);
  if (version === undefined)
    problems.push("ts-standard を入れていない（.copier-answers.yml が無い）");
  else if (latest !== undefined && version !== latest)
    problems.push(`雛形の版が古い（${version}、最新は ${latest}）`);

  const { types, contexts } = mainRules(repo);
  if (!types.has("deletion")) problems.push("main の削除を止めていない");
  if (!types.has("non_fast_forward")) problems.push("main への force push を止めていない");
  if (!types.has("pull_request")) problems.push("main への変更に PR を求めていない");
  if (!contexts.includes("ci")) problems.push("必須のチェックに ci が無い");
  return { repo, problems };
});

if (values.json) {
  console.log(JSON.stringify({ latest, results }, undefined, 2));
} else {
  console.log(`ts-standard の最新の版: ${latest ?? "（取れなかった）"}`);
  for (const { repo, problems } of results) {
    console.log(
      `\n${repo}: ${problems.length === 0 ? "ずれなし" : `${String(problems.length)} 件`}`,
    );
    for (const p of problems) console.log(`  - ${p}`);
  }
}
process.exit(results.some((r) => r.problems.length > 0) ? 1 : 0);
