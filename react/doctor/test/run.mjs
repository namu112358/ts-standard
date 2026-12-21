import { spawnSync } from "node:child_process";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const check = join(root, "react", "doctor", "check.mjs");
const fixtures = fileURLToPath(new URL("./fixtures/", import.meta.url));
const reactDoctorDir = realpathSync(join(root, "node_modules", "react-doctor"));
const reactDoctorBin = join(
  reactDoctorDir,
  JSON.parse(readFileSync(join(reactDoctorDir, "package.json"), "utf8")).bin["react-doctor"],
);

const cases = [
  { file: "ok.jsx", rule: null },
  { file: "ng-index-key.jsx", rule: "no-array-index-as-key" },
];

const makeProject = (file) => {
  const dir = mkdtempSync(join(tmpdir(), "ts-standard-react-doctor-"));
  writeFileSync(
    join(dir, "package.json"),
    JSON.stringify({
      name: "fixture",
      private: true,
      type: "module",
      dependencies: { react: "19.2.0" },
    }),
  );
  writeFileSync(
    join(dir, "doctor.config.mjs"),
    'export { default } from "@namu112358/ts-standard/react/doctor.config.mjs";\n',
  );
  mkdirSync(join(dir, "src"));
  cpSync(join(fixtures, file), join(dir, "src", file));
  mkdirSync(join(dir, "node_modules", ".bin"), { recursive: true });
  mkdirSync(join(dir, "node_modules", "@namu112358"));
  symlinkSync(root, join(dir, "node_modules", "@namu112358", "ts-standard"));
  symlinkSync(reactDoctorBin, join(dir, "node_modules", ".bin", "react-doctor"));
  return dir;
};

let bad = 0;
for (const { file, rule } of cases) {
  const dir = makeProject(file);
  const run = spawnSync(process.execPath, [check, "--no-cache", "."], {
    cwd: dir,
    encoding: "utf8",
  });
  rmSync(dir, { recursive: true, force: true });
  const out = run.stdout + run.stderr;
  const loaded = !out.includes("Failed to load doctor.config");
  const passed =
    loaded && (rule === null ? run.status === 0 : run.status !== 0 && out.includes(rule));
  if (!passed) bad++;
  const want = rule ?? "違反なし";
  console.log(`${passed ? "ok " : "NG "} ${file}: ${want}（終了コード ${run.status}）`);
  if (!passed) console.log(out);
}

process.exit(bad ? 1 : 0);
