# ts-standard

TypeScript の製品リポジトリに、開発の道具と設定を配る copier の雛形です。作ったあとも、雛形の新しい版を `copier update` の PR で受け取れます。[development-template](https://github.com/Azusa-denki/development-template) の後を継ぎます。

## 使い方

copier は 1 回だけ入れます。

```sh
uv tool install copier
```

新しいリポジトリを作るときは、質問に答えます。

```sh
copier copy gh:namu112358/ts-standard <フォルダ>
cd <フォルダ>
pnpm install
pnpm run check
```

今あるリポジトリに入れるときも `copier copy` を使います。既存のファイルと食い違う所は copier が尋ねるので、差分を見て PR にします。

雛形の新しい版を取り込むときは、次を流して差分を PR にします。

```sh
copier update
```

## 質問

| 質問 | 既定値 | 変わるもの |
| --- | --- | --- |
| `project_name` | フォルダ名 | package.json、README、AGENTS.md |
| `description` | 空 | README、AGENTS.md |
| `framework` | `next` | `none` か `next`。Oxlint の設定、next.config.ts、`src/app/` |
| `use_vercel` | Next.js なら有効 | vercel.json |
| `use_supabase` | 無効 | supabase/config.toml、.env.example |
| `node_version` | `24` | .node-version |

## ファイルの仕分け

配るファイルは、揃え方で 4 種類に分かれます。同期の PR が出るのは「中身ごと配る」ファイルだけです。

| 仕分け | ファイル | 揃え方 |
| --- | --- | --- |
| 入口だけ置く | tsconfig.json、.oxlintrc.json、oxfmt.config.mjs、vitest.config.mjs、.textlintrc.json、.markdownlint-cli2.jsonc | 中身は [check-presets](https://github.com/namu112358/check-presets) にある。版は Dependabot が上げる |
| 入口だけ置く | .github/workflows/ci.yml | 中身はこのリポジトリの共通のワークフローにある。雛形の commit の SHA で呼び、copier update が上げる |
| 入口だけ置く | lefthook.yml | 中身はこのリポジトリの lefthook-common.yml にある |
| 中身ごと配る | package.json、AGENTS.md、CLAUDE.md、.claude/settings.json、.github/ のテンプレートと dependabot.yml、.editorconfig、.gitignore、.node-version、pnpm-workspace.yaml、scripts/check-all.mjs、docs/github-writing.md | copier update の差分で届く |
| 最初だけ配る | README.md、docs/agents/project.md、.dependency-cruiser.mjs、.mergify.yml、.env.example、next.config.ts、vercel.json、supabase/config.toml、src/ | copier.yml の `_skip_if_exists`。以後は製品側で育てる |
| 製品固有 | src/ の中身、supabase/migrations/、pnpm-lock.yaml | ここは関与しない |

製品だけの説明と罠は docs/agents/project.md に書きます。AGENTS.md は中身ごと配るので、製品側で直すと更新のたびに衝突します。

## 共通のワークフロー

製品の CI が呼ぶ Reusable Workflow を、`.github/workflows/` に置いています。`on: workflow_call` を持つファイルが、呼ぶものです。入力は、各ファイルの `on.workflow_call.inputs` が正です。

| ワークフロー | 中身 |
| --- | --- |
| node-check.yml | `pnpm install` と `pnpm run check` |
| workflow-lint.yml | actionlint |
| secret-scan.yml | gitleaks。PR・push の差分の範囲だけを見る |
| dependency-review.yml | PR で増えた依存の脆弱性とライセンス |

- 製品の ci.yml は、雛形の commit の SHA で呼びます。雛形と共通のワークフローは、いつも同じ版になります。
- 必須のチェックにするのは、呼ぶ側のまとめのジョブ（`ci`）です。
- このリポジトリは公開なので、どのリポジトリからも呼べます。費用は、呼ぶ側のリポジトリにかかります。
- 決まりは [Azusa-denki/reusable-workflows](https://github.com/Azusa-denki/reusable-workflows) から引き継ぎます。アクションは SHA で固定し、`permissions` は要るものだけにし、`secrets: inherit` と `pull_request_target` を使いません。

共通のワークフローを変えたら、PR の題を `feat:` か `fix:` にします。`ci:` のままだと版が出ず、製品に届きません。

## ファイルでない設定の監査

ルールセットや必須のチェックは copier では揃いません。`scripts/audit.mjs` が、製品リポジトリの雛形の版と、main のルールセットを確かめます。

```sh
node scripts/audit.mjs Azusa-denki/keishin-app
```

週に 1 回、audit のワークフローが同じものを流します。製品リポジトリを読めるトークンを、秘密の値 `AUDIT_TOKEN` に入れます。

## 版

版は `vX.Y.Z` の形です。main へのマージのたびに、semantic-release が PR の題の頭から次の版を決め、タグと Release を作ります。copier は、最新のタグを雛形の版として使います。

| 変更 | 題の頭 | 版 |
| --- | --- | --- |
| 製品側で手の作業が要る（質問を消す・ファイルを移す） | `feat!:`・`fix!:` | メジャー |
| 配るファイルや質問を足す、道具の版を上げる | `feat:` | マイナー |
| それ以外の、配るファイルの直し | `fix:` | パッチ |
| 製品に届かない変更（このリポジトリの CI・文書） | `docs:`・`ci:`・`chore:` など | 上がらない |

## このリポジトリを直すとき

- `pnpm install`: 最初に 1 回。
- `pnpm run check`: このリポジトリ自身の Lint・整形・文書の検査。
- `pnpm test`: 雛形から 2 通りのリポジトリを作り、検査と、同じ版への `copier update` で差分が出ないことを確かめる。copier が要る。

template/package.json.jinja の道具の版は、Dependabot が上げません。check-presets や道具の版を上げるときは、手で直して `feat:` の PR にします。
