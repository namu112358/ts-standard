# ts-standard

TypeScript のリポジトリで使う、検査の道具の共有設定です。型の検査・Lint・整形・依存の向き・重複・テストの設定を、npm のパッケージで配ります。

複数のリポジトリが同じパッケージを読み込むので、設定は 1 か所で直せます。各リポジトリは、版を上げる PR を Dependabot で受け取ります。

## 入れ方

npm に `@namu112358/ts-standard` の名前で出しています。

<!-- x-release-please-start-version -->

```json
{
  "devDependencies": {
    "@namu112358/ts-standard": "1.3.0"
  }
}
```

<!-- x-release-please-end -->

- 版は 1 つに決めて書きます。範囲（`^` など）は使いません。
- 新しい版は、Dependabot の `npm` の更新が PR で出します。変わった中身は、GitHub の Release の説明にあります。
- npm の版には来歴（provenance）が付きます。どの commit とワークフローから作った版かを、npm の画面で確かめられます。
- Node は 22 以降で動きます（`engines`）。サポートの続いている LTS の版です。
- 各道具の設定ファイル（入口のファイル）は、使う側で書きます。書き方は下の各節にあります。

## 考え方

ルールは、あるべき形で決めます。今あるコードに合わせて、緩めません。

- 新しいリポジトリは、ルールをそのまま入れて、違反が 0 の状態で始めます。
- 今あるリポジトリは、今ある違反を一覧（ベースライン）に載せて据え置き、新しい違反だけを止めます。今あるコードのせいで、PR がマージできなくなるのを避けるためです。
- リポジトリだけの決まりは、使う側の設定に足します。ここのルールを切ったり緩めたりする設定は、足しません。

### ルールを足す基準

- 理由を 1 行で言える。
- 道具の既定のルールで足りるなら、自作しない。
- 自作のルールと道具には、止める例と通す例のテストが付いている。

### 閾値の決め方

数で決める上限は、広く使われている道具の既定値から選びます。既定値が道具ごとに違うときは、厳しいほうを選びます。製品のコードに合わせて決めると、今のコードの癖がそのまま上限になるからです。

| 閾値 | 設定 | 値 | ESLint の既定 | SonarQube の既定 | 選んだ根拠 |
| --- | --- | --- | --- | --- | --- |
| ファイルの行数 | `max-lines`・Fallow の `maxFileLines` | 300 | 300 | 1000（S104） | ESLint |
| 関数の行数 | `max-lines-per-function`・Fallow の `maxUnitSize` | 50 | 50 | 200（S138） | ESLint |
| 循環的複雑度 | `complexity`・Fallow の `maxCyclomatic` | 10 | 20 | 10（S1541） | SonarQube |
| 入れ子の深さ | `max-depth` | 3 | 4 | 3（S134） | SonarQube |
| 認知的複雑度 | Fallow の `maxCognitive` | 15 | なし | 15（S3776） | SonarQube |
| 重複とみなす大きさ | jscpd の `minTokens`・`minLines` | 50・5 | なし | なし | jscpd の既定 |

- SonarQube の値は、JavaScript と TypeScript のルールの既定値です。`eslint-plugin-sonarjs` 4.2.3 の設定の既定値で確かめました。
- ESLint の値は、ESLint 10.17.0 のルールの既定値です。
- Fallow の既定値（循環的複雑度 20・関数 60 行・ファイルの行数は無効）は、どちらよりも緩いので使いません。
- 重複の数（jscpd の `threshold`）は 0 です。既定値ではありません。重複は 1 つでも共通の部品に切り出すという決まりで決めています。
- 参考: [ESLint のルール](https://eslint.org/docs/latest/rules/)・[SonarQube の JavaScript のルール](https://rules.sonarsource.com/javascript/)

## 中身

型（tsconfig）・Lint（Oxlint）・整形（Oxfmt）の 3 つを、それぞれ 1 つの道具に持たせます。

| もの | 場所 | 役目 |
| --- | --- | --- |
| tsconfig の土台 | `tsconfig.json` | 型の検査の厳しさ |
| Oxlint の設定 | `oxlint/base.json`・`oxlint/react.json`・`oxlint/next.json` | 書き方の誤りと、大きさの上限 |
| Oxfmt の設定 | `oxfmt.json` | 整形と、import の並べ替え |
| dependency-cruiser の設定 | `dependency-cruiser/base.mjs` | 依存の向きの共通の決まり |
| 依存の向きの合否 | `check-depcruise` のコマンド | dependency-cruiser の結果から合否を決める |
| jscpd の設定 | `jscpd.json` | コードの重複 |
| Vitest の設定 | `vitest/base.mjs` | テストの動かし方 |
| Playwright の設定 | `playwright/base.mjs` | 画面のテストの動かし方 |
| Knip の設定 | `knip/base.mjs` | 使っていないファイル・export・依存 |
| Fallow の設定 | `fallow.json` | 変更が持ち込んだ負債（使われないコード・複雑さ・重複） |
| 型の網羅の合否 | `check-type-coverage` のコマンド | `any` になった値を残さない |
| ast-grep のルール | `ast-grep/rules/` | Oxlint が見ない書き方（その場の無効化・テストを外すオプション） |

## 使い方

このパッケージとあわせて、道具そのものを入れます。

```bash
pnpm add --save-dev --save-exact oxlint oxlint-tsgolint oxfmt
```

`.oxlintrc.json` は、次のように書きます。React と Next.js を使わないリポジトリは、その行を外します。

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "extends": [
    "./node_modules/@namu112358/ts-standard/typescript/oxlint/base.json",
    "./node_modules/@namu112358/ts-standard/typescript/oxlint/react.json",
    "./node_modules/@namu112358/ts-standard/typescript/oxlint/next.json"
  ],
  "options": {
    "typeAware": true,
    "reportUnusedDisableDirectives": "error",
    "respectEslintDisableDirectives": false,
    "denyWarnings": true
  }
}
```

`options` は、継承では引き継がれないので、使う側に書きます。

`oxfmt.config.mjs`:

```js
import base from "@namu112358/ts-standard/typescript/oxfmt.json" with { type: "json" };

export default base;
```

Oxfmt には `extends` がありません。JavaScript の設定ファイルで `oxfmt.json` を読み込み、そのまま返します。整形しないものがあれば、`{ ...base, ignorePatterns: [...base.ignorePatterns, "dist/**"] }` のように足します。

Oxfmt が自分で見つける設定ファイルは `.oxfmtrc.json` だけなので、`-c` で場所を渡します。エディタの拡張機能でも、設定ファイルの場所を指定します。

整形のあとは、`format:check` を流して確かめます。1 回の整形で直りきらず、もう一度かけると変わることがあります。

`tsconfig.json` は、次のように書きます。`extends` に並べたものは、後ろが前を上書きします。

```json
{
  "extends": ["@namu112358/ts-standard/typescript/tsconfig.json"]
}
```

`package.json` の `scripts`:

```json
{
  "typecheck": "tsc --noEmit",
  "lint": "oxlint",
  "format": "oxfmt -c oxfmt.config.mjs",
  "format:check": "oxfmt -c oxfmt.config.mjs --check"
}
```

## 型（tsconfig）

| 設定 | 理由 |
| --- | --- |
| `strict` | 型の検査の土台 |
| `noUncheckedIndexedAccess` | 配列や表を添え字で読んだ値は、無いことがある。無い場合を書かせる |
| `verbatimModuleSyntax` | 型だけの import を `import type` と書かせ、実行のときに残る import を見た目どおりにする |
| `isolatedModules` | ファイルごとに変換する道具（バンドラなど）で動かないコードを止める |
| `exactOptionalPropertyTypes` | 省ける欄に `undefined` を入れることと、欄が無いことを分ける |
| `noImplicitOverride` | 親のクラスのメソッドを上書きするときに `override` を書かせる。親の名前が変わったときに気づける |
| `noImplicitReturns` | 値を返す関数で、返さずに終わる道を止める |
| `noFallthroughCasesInSwitch` | `switch` で、次の `case` へ黙って流れる書き方を止める |
| `noPropertyAccessFromIndexSignature` | 有るか分からない欄は、`obj["key"]` の形で読ませる |
| `noUnusedLocals`・`noUnusedParameters` | 使っていない変数・引数を止める |
| `allowUnreachableCode`・`allowUnusedLabels` を `false` | 届かないコードと、使っていないラベルを止める |

設定は、広く使われる `@tsconfig/strictest`（2.0）にそろえています。`esModuleInterop` は、厳しさにかかわらないので入れていません。

### 型の網羅（type-coverage）

道具は `pnpm add --save-dev --save-exact type-coverage` で入れます。

tsc は、`any` の値を使っても止めません。type-coverage は、型が `any` になった識別子を数えます。`check-type-coverage` のコマンドが、決まった指定で流します。

| 指定 | 理由 |
| --- | --- |
| `--at-least 100` | `any` を 1 つも残さない。「閾値の決め方」のとおり、厳しいほうにする |
| `--strict` | `any[]`・`Promise<any>` のような、型引数の中の `any` も数える。`!`（null でないと言い切る書き方）と、`as` で型を言い切る書き方も数える。`as const` と `as unknown` は数えない |
| `--detail`・`--show-relative-path` | 数えた場所を、相対のパスで出す |
| `--report-unused-ignore` | 要らなくなった無効化のコメントも出す |

```json
{
  "lint:type-coverage": "check-type-coverage"
}
```

- リポジトリの直下の `tsconfig.json` を読みます。ほかの指定は、そのまま `type-coverage` に渡ります。
- TypeScript 7.0 では動きません。7.1 以降か、6 以前を使います。
- `type-coverage:ignore-next-line` などの、その場の無効化のコメントは、ast-grep の `no-inline-suppression` が止めます。

## Lint（Oxlint）

違反はすべて止めます。警告のまま残すルールはありません。

| ルール | 見るもの | 理由 |
| --- | --- | --- |
| `correctness` のカテゴリ | 誤りであることがほぼ確かな書き方 | Oxlint の既定 |
| 型を使うルール | 待っていない Promise、場合分けの漏れ | 型の検査だけでは見つからず、動かして初めて分かる誤りになる |
| `no-explicit-any`・`no-non-null-assertion`・`ban-ts-comment` | 型の検査を黙らせる書き方 | 黙らせた所から、型で防げたはずの誤りが入る |
| `strict-boolean-expressions` | `null` になりうる真偽・文字列・数と、`any` を条件に使う書き方 | 「無い」と `false`・空の文字列・0 を読み違える誤りを止める |
| `max-lines`（300）・`max-lines-per-function`（50）・`complexity`（10） | 大きすぎるファイル・関数、入り組んだ分かれ道 | 読む人も AI も、1 度に追える大きさに保つ |
| `check-presets/no-comments` | コメント | コメントは、コードとずれても検査が通る。名前・型・関数の分け方で伝える |
| `max-depth`（3）・`no-else-return`・`unicorn/no-lonely-if` | 深い入れ子、早く返せば要らない `else` | 入れ子が深いと、どの条件の中にいるかを追えなくなる |
| `no-useless-catch` | 受けた例外をそのまま投げ直すだけの `catch` | 何もしない `try` は、読む所を増やすだけ |
| `import/no-cycle` | import の循環 | 読み込みの順で動きが変わり、分けて直せなくなる |
| `oxc/no-barrel-file` | まとめて出し直すだけのファイル | どこで定義したかが追いにくくなり、要らないものまで読み込む |
| `no-unused-vars` | 使っていない変数・引数 | 消し忘れか、書き間違い |
| `unicorn/no-abusive-eslint-disable` | ルールの名前の無い無効化のコメント | 何を外したのかが分からなくなる |
| テストの中の `only`・`skip`・`fixme`・`todo` | 外したまま残ったテスト | 外したテストが守っていた誤りを見逃す |

- `strict-boolean-expressions` の設定の値は、typescript-eslint の既定のままです。
- 型を使うルールは、`no-floating-promises`・`no-misused-promises`・`switch-exhaustiveness-check` などです。全部の名前は `oxlint/base.json` にあります。
- テストのファイルでは、大きさの上限と `no-non-null-assertion` を外しています。
- 行数の上限は、空行とコメントの行も数えます。ESLint の既定の数え方で、数えない数え方より厳しいからです。
- テストの `only`・`skip` は、名前で止めています。Oxlint のテスト用のルールは、Vitest と Jest の書き方だけを見て、`node:test` と Playwright の書き方を見ないためです。`test("…", { skip: true }, …)` の形は見つけられません。
- `no-floating-promises` は、`node:test` の `test`・`describe` などの呼び出しを通します。戻り値の Promise を待たない書き方が、その道具の決まった使い方だからです。
- `react.json` は、フックの決まり（`rules-of-hooks`・`exhaustive-deps`）とアクセシビリティ（`jsx-a11y`）を足します。`next.json` は、Next.js のルールを足します。

### コメントのルール

`check-presets/no-comments` は、自作のルールです。Oxlint の JS プラグインの仕組みで動きます。場所は `oxlint/plugin/index.mjs` です。

残せるコメントは、次の 5 つだけです。

- ライセンスの表示。ファイルの先頭にあり、`license`・`copyright`・`SPDX` のどれかを含むもの。
- `export` の直前の `/** */`。公開するものの約束を書く。
- 型を書く `/** */`。`@type`・`@param`・`@returns`・`@typedef` などを含むもの。JavaScript のファイルで、型の検査に使う。
- URL か Issue の番号（`#123`）を含むコメント。外の決まりで変えられない所の理由を、リンクで示す。
- 道具への指示。`prettier-ignore`・`@ts-expect-error`・`/// <reference` などです。

ルールは、コメントの中身が正しいかを見ません。自分たちのコードの分かりにくさは、コメントで補わず、名前や型を直します。

このルールは pstack の `no-comments` の考え方を、入れ子と `catch` のルールは cursor-team-kit の `deslop` の考え方を写したものです。写したのは、機械で判定できる範囲だけです。

判定できない所は、使う側の `AGENTS.md` の決まりに書きます。信頼できる経路での念のための検査が、その例です。

JS プラグインは、Oxlint でまだアルファ版の仕組みです。Oxlint を新しくするときは、このリポジトリのテスト（`pnpm test`）で動きを確かめます。

リポジトリだけの決まり（読んでよい場所の制限など）は、使う側の `.oxlintrc.json` に足します。

## 整形（Oxfmt）

整形は Oxfmt の既定のままにします。1 行の幅や引用符を、リポジトリごとに決めません。足しているのは、import の並べ替えだけです。

Markdown は整形しません。文書の検査は、このパッケージでは配りません。

## 今あるコードに入れるとき

ルールは、今あるコードに合わせて緩めません。今ある違反は、一覧（ベースライン）に載せて据え置き、新しい違反だけを止めます。

| 道具 | 据え置き方 |
| --- | --- |
| Oxlint | `oxlint --suppress-all` で `oxlint-suppressions.json` を作る |
| dependency-cruiser | `depcruise --config .dependency-cruiser.mjs -T baseline -f .dependency-cruiser-known-violations.json <対象>` で一覧を作る。`check-depcruise` は、この一覧があれば、載った違反を数えない |
| tsc・jscpd | 一覧を持てないので、違反を直してから入れる |
| type-coverage | 一覧を持てないので、`any` を直してから入れる |
| Knip | 一覧を持てないので、違反を直してから入れる |
| Fallow | 一覧は要らない。`fallow audit --base` が、土台の commit との差だけを数える |
| ast-grep | 一覧を持てないので、違反を直してから入れる |
| Squawk | 流し終えたマイグレーションは直せないので、新しいファイルだけを検査する |
| Supabase Lint | 一覧を持てないので、違反を直してから入れる |
| Splinter | 一覧を持てないので、違反を直してから入れる |
| publint | 一覧を持てないので、指摘を直してから入れる |
| arethetypeswrong | 一覧を持てないので、指摘を直してから入れる |
| React Doctor | `check-react-doctor --json --json-out react-doctor-baseline.json` で一覧を作り、`--baseline react-doctor-baseline.json` で渡す |

- 一覧のファイルは commit し、`CODEOWNERS` で持ち主の承認を要るようにします。
- 一覧は減らす一方にします。Oxlint は、直した違反が一覧に残ると落ちます。`oxlint --prune-suppressions` で消します。
- 新しい違反を一覧に足す目的で、`--suppress-all` を流し直しません。
- Oxlint の一覧は、ファイルとルールごとの件数で数えます。同じファイルで 1 つ直して 1 つ増やすと、通ってしまいます。
- Oxlint の一覧が効くのは、`error` のルールだけです。
- Oxlint 1.96 では、この 2 つのオプションは `--help` に出ません。

整形は、入れるときに、全体を 1 回で整形します。その commit は、`.git-blame-ignore-revs` に書いて、`git blame` から外します。

## 依存の向き（dependency-cruiser）

共通の決まりは 3 つです。リポジトリの層の決まりは、使う側で足します。

| 決まり | 理由 |
| --- | --- |
| `no-circular` | 循環した依存は、読み込みの順で動きが変わり、分けて直せなくなる |
| `not-to-unresolvable` | 解決できない import は、動かして初めて落ちる |
| `no-test-from-production` | テストのコードを、テスト以外から読まない |

`.dependency-cruiser.mjs`:

```js
import base from "@namu112358/ts-standard/typescript/dependency-cruiser/base.mjs";

export default {
  ...base,
  forbidden: [...base.forbidden],
};
```

TypeScript のファイルは swc で読みます（`parser: "swc"`）。使う側に `dependency-cruiser` と `@swc/core` を入れます。

合否は、`check-depcruise <対象のパス>...` で決めます。結果の数を見て合否を決めるコマンドです。

`check-depcruise` は、流した場所の `node_modules/.bin` にある `depcruise` を使います。PATH から探さないのは、PATH に入った別のコマンドを動かさないためです。

dependency-cruiser の終了コードは使いません。終了コードは違反の件数そのもので、256 件のときは 0 に戻ります。1 つもファイルを読めなくても通ります。

```json
{
  "lint:arch": "check-depcruise src scripts tests"
}
```

## 重複（jscpd）

重複は 1 つでも止めます。テスト・文書・設定のファイルは見ません。jscpd には設定を読み込む仕組みが無いので、`--config` で場所を渡します。

```json
{
  "lint:dup": "jscpd --config node_modules/@namu112358/ts-standard/typescript/jscpd.json src scripts"
}
```

## テスト（Vitest）

テストの結果が、動かす人や順番で変わらないようにします。

| 設定 | 理由 |
| --- | --- |
| `allowOnly: false` | `only` を残すと、ほかのテストが黙って外れる。CI の外でも止める |
| `retry: 0` | 落ちたテストを流し直して通すと、不安定なテストが隠れる |
| `passWithNoTests: false` | テストを 1 つも見つけられないときに、通さない |
| `restoreMocks`・`unstubEnvs`・`unstubGlobals` | 差し替えた関数・環境変数・グローバルを、テストごとに元へ戻す。前のテストの差し替えに頼るテストを作らせない |
| `coverage.reporter`（`text-summary`・`lcov`・`json`） | 試験の網羅を測るとき（`vitest run --coverage`）に、SonarQube Cloud が読む `lcov.info` と、Fallow が読む `coverage-final.json` を書く |

`vitest.config.mjs`:

```js
import { defineConfig, mergeConfig } from "vitest/config";
import base from "@namu112358/ts-standard/typescript/vitest/base.mjs";

export default mergeConfig(
  base,
  defineConfig({
    test: {
      include: ["src/**/*.test.ts"],
    },
  }),
);
```

対象のファイルや、ブラウザの環境などは、使う側で足します。網羅を測る仕組みも、使う側で入れます。`@vitest/coverage-v8` か `@vitest/coverage-istanbul` です。

## 画面のテスト（Playwright）

落ちたテストを流し直して通すことを、止めます。

| 設定 | 理由 |
| --- | --- |
| `forbidOnly: true` | `only` を残すと、ほかのテストが黙って外れる。CI の外でも止める |
| `retries: 0` | 落ちたテストを流し直して通すと、不安定なテストが隠れる |
| `failOnFlakyTests: true` | テストの側で再試行を足しても、2 回め以降に通ったテストを落とす |

`playwright.config.ts`:

```ts
import { defineConfig } from "@playwright/test";
import base from "@namu112358/ts-standard/typescript/playwright/base.mjs";

export default defineConfig({
  ...base,
  testDir: "e2e",
});
```

Playwright には設定を混ぜる関数が無いので、広げて足します。テストの置き場・ブラウザ・起動するサーバーは、使う側で決めます。

## 未使用（Knip）

道具は `pnpm add --save-dev --save-exact knip` で入れます。

使っていないファイル・export・依存を止めます。消す経路が無いと、コードは増え続けるからです。

| 設定 | 理由 |
| --- | --- |
| `treatConfigHintsAsErrors: true` | 設定に残った要らない指定（もう無いファイルの除外など）も止める。設定が実態とずれたまま残らないようにする |

`knip.config.js` は、次のように書きます。`package.json` の `type` が `module` のときの例です。

```js
import base from "@namu112358/ts-standard/typescript/knip/base.mjs";

export default {
  ...base,
  ignoreDependencies: ["@swc/core"],
};
```

- dependency-cruiser が使う `@swc/core` は、どこからも import されません。Knip が使われていないと言うので、使う側で `ignoreDependencies` に足します。
- 設定のファイルの名前は `knip.config.js` か `knip.config.ts` にします。Knip は `knip.config.mjs` を設定のファイルと見なしません。
- 入口（`entry`）は、Knip が `package.json` とフレームワークの設定から見つけます。見つからない入口だけを足します。

```json
{
  "lint:unused": "knip"
}
```

## 負債（Fallow）

道具は `pnpm add --save-dev --save-exact fallow` で入れます。

Fallow は、使われないコード・循環・複雑さ・重複をまとめて測ります。PR では `fallow audit` で、変更が持ち込んだものだけを止めます。今ある負債で、PR を止めないためです。

| 設定 | 理由 |
| --- | --- |
| `health` の上限 | Oxlint の上限と同じ数にする。道具ごとに上限が違うと、片方だけが落ちる。数は「閾値の決め方」の表のとおり |
| `audit.gate: "new-only"` | 変更が持ち込んだ指摘だけで落とす |
| `audit.failOnWarnings: true` | 持ち込んだ `warn` の指摘でも落とす。重複の持ち込み（`introduced-clone-group`）などは、既定では `warn` で、落ちない |
| `audit.worsened: "error"` | 上限を超えていた関数を、さらに複雑にした変更も落とす。既定は `warn` で、落ちない |
| `audit.failOnWeakening: true` | 歯止めを弱める変更で落とす。テストを外す・確かめを減らす、無効化のコメントを足す、Fallow の設定を緩める、など |
| `minimumVersion: "3.59.0"` | 古い版の Fallow は、上の 3 つを知らない。版が足りないことを、はっきり知らせて止める |

`.fallowrc.json`:

```json
{
  "extends": "npm:@namu112358/ts-standard/typescript/fallow.json"
}
```

```json
{
  "lint:debt": "fallow audit --base origin/main"
}
```

- pnpm 12 は、`fallow` がエージェント向けのスキルを入れることに、承認を求めます。決めておかないと、導入のたびに承認待ちと出ます。`pnpm approve fallow`（入れる）か `pnpm approve '!fallow'`（入れない）で、`pnpm-workspace.yaml` の `permissions` に書きます。
- CI では、土台の commit を取れるように、checkout の `fetch-depth` を 0 にします。
- 試験の網羅の結果（`coverage-final.json`）が無いと、CRAP（複雑さと網羅から出す危うさの値）は推定になります。網羅の結果は、`fallow audit --coverage coverage/coverage-final.json` で渡します。

## 構文の検査（ast-grep）

道具は `pnpm add --save-dev --save-exact @ast-grep/cli` で入れます。

Oxlint のルールでは見られない書き方を、構文木で止めます。

| ルール | 見るもの | 理由 |
| --- | --- | --- |
| `no-inline-suppression` | `oxlint-disable`・`@ts-ignore`・`NOSONAR`・`istanbul ignore`・`type-coverage:ignore` などの、その場の無効化 | 無効化した所から、検査で防げたはずの誤りが入る。Oxlint は自分の無効化のコメントを止めない。理由を書いた `@ts-expect-error` だけは通す |
| `no-test-skip-option` | `test("…", { skip: true }, …)` のような、テストを外す・流し直すオプション | Oxlint のテストのルールは、`test.skip` のような名前の形しか見ない |

どちらのルールも、`.ts` と `.tsx` を見ます。

`sgconfig.yml`:

```yaml
ruleDirs:
  - node_modules/@namu112358/ts-standard/typescript/ast-grep/rules
```

```json
{
  "lint:ast-grep": "ast-grep scan"
}
```

リポジトリだけのルールは、`ruleDirs` に自分のディレクトリを足して書きます。

pnpm は、`@ast-grep/cli` の導入時のスクリプトを既定で止めます。止めたままでも動きますが、起動のたびに警告が出ます。`pnpm-workspace.yaml` の `allowBuilds` で `"@ast-grep/cli": true` にします。

## 条件で選ぶ道具

使う仕組みで要る・要らないが分かれる道具は、`typescript/` とは別のディレクトリに置きます。使う側は、要るものだけをパスで読みます。

- 読まなければ、何も効きません。
- 道具は任意の依存なので、要るリポジトリだけが入れます。

| ディレクトリ | 使う場面 |
| --- | --- |
| `supabase/` | Supabase の DB を持つリポジトリ |
| `react/` | React の画面を持つリポジトリ |
| `library/` | npm に公開するパッケージ |

### マイグレーションの検査（Squawk）

道具は `pnpm add --save-dev --save-exact squawk-cli` で入れます。

マイグレーションの SQL を流す前に、本番の表を長く止める書き方を止めます。ロックを取る前に待ち時間の上限を決めていない、`concurrently` の無い索引の作成、などです。

| 設定 | 理由 |
| --- | --- |
| ルールは既定のまま、1 つも外さない | 「閾値の決め方」のとおり、標準の厳しいほうにする |
| `assume_in_transaction = true` | Supabase の CLI は、マイグレーションのファイルを transaction で包んで流す。包まれた中では使えない書き方（`create index concurrently` など）も止める |

- Squawk の設定ファイルには、別の設定を読み込む仕組みがありません。`--config` で場所を渡します。
- Postgres の版は、リポジトリの `supabase/config.toml` の `[db]` の `major_version` に合わせて、`--pg-version` で渡します。

```json
{
  "lint:sql": "squawk --config node_modules/@namu112358/ts-standard/supabase/squawk/squawk.toml --pg-version 17 supabase/migrations/*.sql"
}
```

- 流し終えたマイグレーションは、書き換えられません。今あるリポジトリでは、PR で足したファイルだけを渡します。
- Supabase の CLI が transaction で包むことは、Supabase の文書にあります。
  - [Partial migrations and schema inconsistencies from embedded transactions](https://supabase.com/kb/troubleshooting/partial-migrations-and-schema-inconsistencies-from-embedded-transactions)

### 関数の検査（Supabase Lint）

道具は `pnpm add --save-dev --save-exact supabase` で入れます。

`supabase db lint` は、plpgsql_check で PL/pgSQL の関数を検査します。無い列を読む・型の合わない値を入れる、などの誤りを、関数を呼ぶ前に見つけます。`check-supabase-lint` のコマンドが、決まった指定で `supabase db lint` を流します。

| 指定 | 理由 |
| --- | --- |
| `--level warning`・`--fail-on warning` | 警告から出して、警告で落とす。CLI の既定は「落とさない」（`--fail-on none`）で、出すだけになる |
| `--schema public` | 既定では、Supabase が持つスキーマ（`extensions` など）も見る。そこには使う側で直せない指摘がある |

```json
{
  "lint:db": "check-supabase-lint"
}
```

- 起こした DB に対して動きます。先に `supabase start` で起こします。
- 自分のスキーマを足すときは、`--schema public,app` のように渡します。渡すと、`public` の既定は使いません。
- ほかの指定は、そのまま `supabase db lint` に渡ります。

### 権限と性能の検査（Splinter）

道具は `pnpm add --save-dev --save-exact supabase` で入れます。

Splinter は、Supabase の画面にある Security Advisor と Performance Advisor が使う検査です。次のような所を見つけます。

- RLS を有効にしていない表
- 方針（policy）を 1 つも持たない表
- 索引を付けていない外部キー

CLI 3 では `supabase issues` で流れます。`check-supabase-advisors` のコマンドが、決まった指定で流し、合否を決めます。

| 指定 | 理由 |
| --- | --- |
| いちばん軽い `info` から出して、どの重さでも落とす | 「閾値の決め方」のとおり、厳しいほうにする。CLI の既定は「落とさない」 |
| `unused_index`（使われていない索引）だけは数えない | 手元で起こした DB は使われた記録が無く、どの索引も「使われていない」と出る。外部キーの索引を足すと、必ず落ちる |
| `security` と `performance` の検査を終えられなかったら落とす | 検査が流れないまま通るのを防ぐ。`health` は、つないだ本番のプロジェクトでしか流れないので見ない |

```json
{
  "lint:advisors": "check-supabase-advisors"
}
```

- 起こした DB に対して動きます。先に `supabase start` で起こし、マイグレーションを流します。
- ほかの指定は、そのまま `supabase issues` に渡ります。

### React の書き方の検査（React Doctor）

道具は `pnpm add --save-dev --save-exact react-doctor` で入れます。

React Doctor は、React に特有の誤りと遅くなる書き方を見つけます。次のような所です。

- 配列の添字を `key` に使う
- `useEffect` で、ほかの状態から作れる値を持つ
- ループの中で `await` を待つ

設定は `react/doctor.config.mjs` にあります。使う側は、リポジトリの直下に `doctor.config.mjs` を置き、読み込みます。

```js
export { default } from "@namu112358/ts-standard/react/doctor.config.mjs";
```

| 設定 | 理由 |
| --- | --- |
| `blocking: "warning"` | 「閾値の決め方」のとおり、厳しいほうにする。既定は `error` だけで落とす |
| `supplyChain.enabled: false` | 依存の一覧を外のサービス（Socket.dev）へ送るため。依存の検査は Dependabot と dependency-review に任せる |

`check-react-doctor` のコマンドが、`--no-telemetry` と `--yes` を付けて流します。

- `--no-telemetry` は、点数の API・共有の URL・障害の報告を止めます。設定のファイルでは止められません。
- `--yes` は、問いを出さずに、すべてのプロジェクトを見ます。
- ほかの指定は、そのまま `react-doctor` に渡ります。

```json
{
  "lint:react": "check-react-doctor"
}
```

- 移植した React と jsx-a11y のルールも含みます。Oxlint の `react.json` と同じ所を、2 回出すことがあります。
- 設定のファイルを読めないと、React Doctor は既定の設定のまま流れます。出力の `Failed to load doctor.config` を見落とさないようにします。

### 公開するパッケージの検査（publint）

道具は `pnpm add --save-dev --save-exact publint` で入れます。

publint は、公開するパッケージの `package.json` と、実際に入るファイルを照らします。次のような所を見つけます。

- `exports` の指すファイルが無い、または公開のファイルに入らない
- ファイルの形式（ESM と CommonJS）が、拡張子や `type` と合わない
- `type` や `license` のような、書いたほうがよい欄を欠く

`check-publint` のコマンドが、パッケージを詰めて（pack）から検査します。

| 指定 | 理由 |
| --- | --- |
| 警告を誤りとして扱う（`strict`） | 「閾値の決め方」のとおり、厳しいほうにする |
| 提案（suggestion）も含め、1 つでも出たら落とす | publint の CLI は、提案では落ちない。提案も、直せば利用者の環境で困らない |

```json
{
  "lint:package": "check-publint"
}
```

- 今のディレクトリのパッケージを検査します。
- このリポジトリ自身も、`pnpm run check` で検査します。

### 公開するパッケージの型の検査（arethetypeswrong）

道具は `pnpm add --save-dev --save-exact @arethetypeswrong/cli` で入れます。

arethetypeswrong（attw）は、型の宣言のファイルが、実際の JavaScript と同じように解決されるかを見ます。Node の解決の仕方（node10・node16 の CJS と ESM）とバンドラのそれぞれで照らします。

`check-attw` のコマンドが、パッケージを詰めて（pack）から検査します。

| 指定 | 理由 |
| --- | --- |
| `--profile strict` | 解決の仕方をすべて見る。選べる 3 つの profile のうち、いちばん厳しい |

```json
{
  "lint:package": "check-publint && check-attw"
}
```

- ESM だけのパッケージは、`require` から読めないので落ちます。CommonJS の利用者にも出すか、`require` の入口を持たせます。
- 型を持たないパッケージは、検査するものが無いので通ります。このリポジトリ自身も、設定のファイルだけで型を持ちません。
- ほかの指定は、そのまま `attw` に渡ります。

## 共有のワークフロー

GitHub Actions の reusable workflow も、このリポジトリに置きます。各リポジトリは、版のタグを付けて呼びます。版は、Dependabot の `github-actions` の更新が上げます。

| ワークフロー | 呼ぶ場面 | 落とすもの |
| --- | --- | --- |
| `fallow-security.yml` | PR ごと | PR が持ち込んだ、危うい書き方の候補 |
| `fallow-mutation.yml` | 週に 1 回 | 落とさない。テストが見逃す変更を報告する |
| `fallow-similar-code.yml` | 週に 1 回 | 落とさない。意味の似た関数の組を報告する |

### 危うい書き方の候補（Fallow の security）

Fallow の `security` は、XSS・SQL の注入・コマンドの注入などになりうる書き方の候補を見つけます。クライアントのコードへ秘密の環境変数が届く経路も見ます。候補であって、確かめた脆弱性ではありません。

| 指定 | 理由 |
| --- | --- |
| `--gate new` | 変えた行に足した候補で落とす |
| `--gate newly-reachable` | 前からあったが、入口から届くようになった候補で落とす。`new` だけでは見逃す |

- 2 つの指定は同時に使えないので、続けて 2 回流します。
- 今ある候補では落ちません。PR が持ち込んだものだけを止めます。

```yaml
jobs:
  fallow-security:
    uses: namu112358/ts-standard/.github/workflows/fallow-security.yml@v1.3.0 # x-release-please-version
```

- PR のときだけ流れます。ほかの契機では、ジョブを飛ばします。
- Fallow を、開発の依存に入れておきます。Node の版のファイルが `.node-version` でなければ、`with: node-version-file:` で渡します。

### テストが見逃す変更（Fallow の mutation）

Fallow の `mutation` は、ソースに小さな変更（変異）を入れて、テストを流します。テストが通ったままの変異は、テストが見逃す変更です。

- すべてのソースを見るので時間がかかります。PR ごとではなく、週に 1 回流します。
- 生き残った変異があっても落としません。結果は、ジョブのまとめに出ます。
- 共通の形式（mutation-testing-report-schema）の JSON を、成果物 `fallow-mutation-report` に残します。

```yaml
on:
  schedule:
    - cron: "0 18 * * 0"
  workflow_dispatch:

jobs:
  fallow-mutation:
    uses: namu112358/ts-standard/.github/workflows/fallow-mutation.yml@v1.3.0 # x-release-please-version
```

- Fallow と Vitest を、開発の依存に入れておきます。
- 新しい変異を流し始めるのは、既定で 40 分までです。変えるときは `with: time-budget:` で渡します。残りは次の回に回らず、結果で `pending` になります。
- pnpm のプロジェクトがリポジトリの直下に無いときは、`with: working-directory:` でディレクトリを渡します。

### 意味の似た関数の組（Fallow の similar-code）

Fallow の `similar-code` は、書き方が違っても意味の似た関数の組を探します。字面の重複を見る jscpd では見つかりません。

- 手元で動く固定のモデルを使います。コードを外へ送りません。
- モデルは、初回に Hugging Face から取ります。同じ Fallow の版のあいだは、キャッシュから使います。
- 候補であって、まとめてよいとは限りません。人が読んで決めるので、落としません。
- 結果は、ジョブのまとめと成果物 `fallow-similar-code-report`（JSON）に残します。

```yaml
on:
  schedule:
    - cron: "0 18 * * 0"
  workflow_dispatch:

jobs:
  fallow-similar-code:
    uses: namu112358/ts-standard/.github/workflows/fallow-similar-code.yml@v1.3.0 # x-release-please-version
```

- Fallow と、同じ版の `fallow-similar-code` を、開発の依存に入れておきます。版がずれると動きません。Dependabot の更新は、2 つを同じ組にまとめます。

## 版

版は `vX.Y.Z` の形です。PR の題は [Conventional Commits](https://www.conventionalcommits.org/ja/v1.0.0/) の形（`<種類>: <日本語の文>`）で書きます。

main へのマージのたびに、release-please が題の頭から次の版を決め、版の PR を作り直します。版の PR には、次の版の番号と変更履歴（`CHANGELOG.md`）が入ります。

版の PR をマージすると、タグと GitHub Release ができ、CI が npm に出します。npm へは trusted publishing（GitHub Actions の OIDC）で出すので、npm のトークンは置きません。設定は `release-please-config.json`、今の版は `.release-please-manifest.json` にあります。

| 変更 | 題の頭 | 版 |
| --- | --- | --- |
| 使う側の書き換えが要る（ファイルや名前を消す・変える） | `feat!:`・`fix!:` | メジャー |
| ルールや設定を足す・強める | `feat:` | マイナー |
| それ以外の直し | `fix:` | パッチ |
| 使う側に届かない変更（文書・CI・このリポジトリの道具） | `docs:`・`ci:`・`chore:` など | 上がらない |

ルールを足すと、使う側の CI は落ちることがあります。落ちた所は、直すか、今ある違反の一覧に載せて据え置きます。

## このリポジトリを直すとき

- `pnpm install --frozen-lockfile`: 最初に 1 回。
- `pnpm run check`: ルールと道具のテストと、このリポジトリ自身への検査（Lint・整形・文書）。PR を出す前に通します。CI も同じものを流します。
- `pnpm run format`: 整形。

README に書いた版の例は、release-please が版の PR で書き換えます。書き換える場所は、`x-release-please-version` の印を付けた行と、`x-release-please-start-version` の印で囲んだ範囲です。

npm に出すのは `typescript/`・`supabase/`・`react/`・`library/` です。テストのディレクトリは出しません。このリポジトリの CI・文書の検査（textlint・markdownlint）・release-please の設定は、このリポジトリの中だけで使います。

ルールを足すときは、ルールのファイル・テストの例・この説明の表の 3 つを、同じ PR でそろえます。
