import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const dbUrl =
  process.env.SUPABASE_DB_URL ?? "postgresql://postgres:postgres@127.0.0.1:54322/postgres";
const reset = fileURLToPath(new URL("./reset.sql", import.meta.url));

/** 起こした Supabase のディレクトリ。テストは、ここを `--workdir` で渡す。 */
export function supabaseWorkdir() {
  const workdir = process.env.SUPABASE_WORKDIR;
  if (!workdir) {
    console.error("SUPABASE_WORKDIR に、Supabase を起こしたディレクトリを渡す。");
    process.exit(1);
  }
  return workdir;
}

/** DB を空にしてから、SQL のファイルを流す。流せなければ、psql のエラーを返す。 */
export function resetAndApply(sqlFile) {
  const apply = spawnSync(
    "psql",
    [dbUrl, "-q", "-v", "ON_ERROR_STOP=1", "-f", reset, "-f", sqlFile],
    {
      encoding: "utf8",
    },
  );
  return apply.status === 0 ? null : apply.stderr;
}
