# ts-standard

TypeScript の製品リポジトリに、開発の道具と設定を配るリポジトリです。中身は 3 つあります。

- copier の雛形（`template/`）。作ったあとも、雛形の新しい版を `copier update` の PR で受け取れます。
- 検査と整形の共有の設定（`document/`・`typescript/`）。npm に `@namu112358/ts-standard` の名前で出します。
- 製品の CI が呼ぶ共通のワークフロー（`.github/workflows/`）。

[development-template](https://github.com/Azusa-denki/development-template)・[check-presets](https://github.com/namu112358/check-presets)・[reusable-workflows](https://github.com/Azusa-denki/reusable-workflows) の後を継ぎます。check-presets は凍結し、新しいルールはここに足します。3 つの中身は同じ版で出るので、組み合わせがずれません。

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
| 入口だけ置く | tsconfig.json、.oxlintrc.json、oxfmt.config.mjs、vitest.config.mjs、.textlintrc.json、.markdownlint-cli2.jsonc | 中身はこのリポジトリの npm パッケージ（`document/`・`typescript/`）にある。版は copier update が雛形と揃えて上げる |
| 入口だけ置く | .github/workflows/ci.yml | 中身はこのリポジトリの共通のワークフローにある。雛形の commit の SHA で呼び、copier update が上げる |
| 入口だけ置く | lefthook.yml | 中身はこのリポジトリの lefthook-common.yml にある |
| 中身ごと配る | package.json、AGENTS.md、CLAUDE.md、.claude/settings.json、.github/ のテンプレートと dependabot.yml、.editorconfig、.gitignore、.node-version、pnpm-workspace.yaml、scripts/check-all.mjs、docs/github-writing.md | copier update の差分で届く |
| 最初だけ配る | README.md、docs/agents/project.md、.dependency-cruiser.mjs、.mergify.yml、.env.example、next.config.ts、vercel.json、supabase/config.toml、src/ | copier.yml の `_skip_if_exists`。以後は製品側で育てる |
| 製品固有 | src/ の中身、supabase/migrations/、pnpm-lock.yaml | ここは関与しない |

製品だけの説明と罠は docs/agents/project.md に書きます。AGENTS.md は中身ごと配るので、製品側で直すと更新のたびに衝突します。

## 共有の設定

| 向け先 | 中身 | 説明 |
| --- | --- | --- |
| 文書 | textlint のプリセット、markdownlint の設定 | [document/README.md](document/README.md) |
| TypeScript | tsconfig の土台、Oxlint・Oxfmt・dependency-cruiser・jscpd・Vitest・Playwright の設定 | [typescript/README.md](typescript/README.md) |

`catalog.json` に、向け先ごとの設定ファイルと役目を並べています。各向け先の README の表は、ここから `pnpm run catalog` で作ります。表を手で直さず、`catalog.json` を直します。

雛形から作ったリポジトリは、別名で入れます。textlint は、名前が `textlint-rule-preset-` で始まるパッケージをプリセットとして読むためです。版は雛形の版と同じで、`copier update` が上げます。

```json
{
  "devDependencies": {
    "textlint-rule-preset-ts-standard": "npm:@namu112358/ts-standard@1.0.0"
  }
}
```

Oxlint の自作のルールの名前は、check-presets のときと同じ `check-presets/no-comments` のままにしています。今あるリポジトリが、違反の一覧（ベースライン）を書き換えずに移れるためです。

### 考え方

ルールは、あるべき形で決めます。今あるコードや文書に合わせて、緩めません。

- 新しいリポジトリは、ルールをそのまま入れて、違反が 0 の状態で始めます。
- 今あるリポジトリは、今ある違反を一覧（ベースライン）に載せて据え置き、新しい違反だけを止めます。今あるコードのせいで、PR がマージできなくなるのを避けるためです。
  - 一覧は減らす一方にします。違反を直したら一覧からも消し、新しい違反を一覧に足しません。
  - 一覧を持てない道具は、違反を直してから入れます。道具ごとの扱いは、[TypeScript 向けの説明](typescript/README.md#今あるコードに入れるとき)にあります。
- リポジトリだけの決まりは、使う側の設定に足します。ここのルールを切ったり緩めたりする設定は、足しません。

#### ルールを足す基準

- 理由を 1 行で言える。
- 道具の既定のルールで足りるなら、自作しない。
- 自作のルールと道具には、止める例と通す例のテストが付いている。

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

雛形・共有の設定・共通のワークフローは、同じ版で出ます。npm へは trusted publishing（GitHub Actions の OIDC）で出すので、npm のトークンは置きません。

| 変更 | 題の頭 | 版 |
| --- | --- | --- |
| 製品側で手の作業が要る（質問を消す・ファイルを移す・入力を消す） | `feat!:`・`fix!:` | メジャー |
| 配るファイル・質問・ルール・入力を足す、道具の版を上げる | `feat:` | マイナー |
| それ以外の、配るファイルの直し | `fix:` | パッチ |
| 製品に届かない変更（このリポジトリの CI・文書） | `docs:`・`ci:`・`chore:` など | 上がらない |

## このリポジトリを直すとき

- `pnpm install`: 最初に 1 回。
- `pnpm run check`: 共有の設定のテストと、このリポジトリ自身への検査（Lint・整形・文書）。このリポジトリ自身も、共有の設定をそのまま使います。
- `pnpm run test:render`: 雛形から 2 通りのリポジトリを作り、検査と、同じ版への `copier update` で差分が出ないことを確かめる。共有の設定は、npm の版でなく作業中の中身を使う。copier が要る。

ルールを足すときは、ルールのファイル・テストの例・向け先の説明の表の 3 つを、同じ PR でそろえます。

template/package.json.jinja の道具の版は、Dependabot が上げません。道具の版を上げるときは、手で直して `feat:` の PR にします。
