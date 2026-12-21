# Changelog

## [1.4.0](https://github.com/namu112358/ts-standard/compare/v1.3.0...v1.4.0) (2026-12-21)


### 機能

* Fallow の mutation の共有ワークフローを、このリポジトリの CI で流して確かめる ([#38](https://github.com/namu112358/ts-standard/issues/38)) ([5c3ef9c](https://github.com/namu112358/ts-standard/commit/5c3ef9c50252eeb9048598f3b0cd5548e8abbff2))
* strict-boolean-expressions を typescript-eslint の既定の厳しさにする ([#32](https://github.com/namu112358/ts-standard/issues/32)) ([f5277c5](https://github.com/namu112358/ts-standard/commit/f5277c57f9bb4503283b3a61d3117bc33cabf86f))
* 動く Node の下限を engines で 22 以降と示す ([#39](https://github.com/namu112358/ts-standard/issues/39)) ([fcfab8b](https://github.com/namu112358/ts-standard/commit/fcfab8b1a34527abb4070000fea4af62dcc4f464))


### バグの直し

* Supabase の CLI のキャッシュをパッケージに入れない ([#34](https://github.com/namu112358/ts-standard/issues/34)) ([e106c08](https://github.com/namu112358/ts-standard/commit/e106c0845b01bbb4d37c6ce86409a51f58b70f47))

## [1.3.0](https://github.com/namu112358/ts-standard/compare/v1.2.0...v1.3.0) (2026-12-21)


### 機能

* any になった値を残さない type-coverage の検査を足す ([#26](https://github.com/namu112358/ts-standard/issues/26)) ([0619228](https://github.com/namu112358/ts-standard/commit/06192280e41ea205ea0f87262b45f5cf5859c678))
* 公開するパッケージの型を arethetypeswrong で検査する ([#29](https://github.com/namu112358/ts-standard/issues/29)) ([16740a8](https://github.com/namu112358/ts-standard/commit/16740a8a03bffcba01e7c05a5de70dea79653529))
* 公開するパッケージを publint で検査する library/ の入口を足す ([#27](https://github.com/namu112358/ts-standard/issues/27)) ([0d2b068](https://github.com/namu112358/ts-standard/commit/0d2b0688d33ec8ec48a0754aebf59489887de684))

## [1.2.0](https://github.com/namu112358/ts-standard/compare/v1.1.0...v1.2.0) (2026-12-21)


### 機能

* Fallow の audit で、持ち込んだ warn と歯止めを弱める変更も落とす ([#20](https://github.com/namu112358/ts-standard/issues/20)) ([8bc3f58](https://github.com/namu112358/ts-standard/commit/8bc3f587b5e9f0efb09c35342ac1636d1950a9a6))
* PR が持ち込んだ危うい書き方を止める Fallow の security の共有ワークフローを足す ([#21](https://github.com/namu112358/ts-standard/issues/21)) ([8d8cee2](https://github.com/namu112358/ts-standard/commit/8d8cee2c400142619ef85133b099653666704167))
* React の書き方を React Doctor で検査する react/ の入口を足す ([#25](https://github.com/namu112358/ts-standard/issues/25)) ([bd96ff6](https://github.com/namu112358/ts-standard/commit/bd96ff6f0be3159cad6178ee830436c1670a3494))
* テストが見逃す変更を週ごとに報告する Fallow の mutation の共有ワークフローを足す ([#23](https://github.com/namu112358/ts-standard/issues/23)) ([652bad4](https://github.com/namu112358/ts-standard/commit/652bad415165651fc8debd01c8314e93177e7963))
* 意味の似た関数の組を週ごとに報告する Fallow の similar-code の共有ワークフローを足す ([#24](https://github.com/namu112358/ts-standard/issues/24)) ([acf23e4](https://github.com/namu112358/ts-standard/commit/acf23e48cabd4c95784d4ab829957818dafbb51c))

## [1.1.0](https://github.com/namu112358/ts-standard/compare/v1.0.1...v1.1.0) (2026-12-21)


### 機能

* Oxlint が見ない書き方を止める ast-grep のルールを足す ([#12](https://github.com/namu112358/ts-standard/issues/12)) ([7d2fa69](https://github.com/namu112358/ts-standard/commit/7d2fa6980371f41b9d3824d295c0bf36be38f9b2))
* Supabase のマイグレーションを検査する Squawk の共有設定を足す ([#17](https://github.com/namu112358/ts-standard/issues/17)) ([6c46e03](https://github.com/namu112358/ts-standard/commit/6c46e0330151336a3f2c270c8b6a6cb5ec303b0c))
* Supabase の権限と性能を Splinter で検査する check-supabase-advisors を足す ([#19](https://github.com/namu112358/ts-standard/issues/19)) ([8882cf0](https://github.com/namu112358/ts-standard/commit/8882cf0b0b393a06bacdb39bffeafc6160aaa0a6))
* Supabase の関数を厳しい指定で検査する check-supabase-lint を足す ([#18](https://github.com/namu112358/ts-standard/issues/18)) ([80dec00](https://github.com/namu112358/ts-standard/commit/80dec00a0f516973700d4b644236ddf37038dd33))
* Vitest で測った網羅を、SonarQube Cloud と Fallow が読む形で書く ([#13](https://github.com/namu112358/ts-standard/issues/13)) ([53ba900](https://github.com/namu112358/ts-standard/commit/53ba900d6ae0e3f382cd8dde1dba857571ee9aa6))
* 使っていないコードと依存を止める Knip の共有設定を足す ([#10](https://github.com/namu112358/ts-standard/issues/10)) ([f7dfad9](https://github.com/namu112358/ts-standard/commit/f7dfad9c6338e3263b9bdf2ffa4c097a5693bc98))
* 変更が持ち込んだ負債を止める Fallow の共有設定を足す ([#11](https://github.com/namu112358/ts-standard/issues/11)) ([a119d0d](https://github.com/namu112358/ts-standard/commit/a119d0d38d79b85a8b7c00bce5d7b0470ae7e892))


### バグの直し

* 行数の上限で、空行とコメントの行も数える ([#16](https://github.com/namu112358/ts-standard/issues/16)) ([98eed79](https://github.com/namu112358/ts-standard/commit/98eed7919455ae48902b6fd5cd7536dda79313c4))

## [1.0.1](https://github.com/namu112358/ts-standard/compare/v1.0.0...v1.0.1) (2026-12-21)


### バグの直し

* 版を出したときに npm に出すジョブが飛ばされる不具合を直す ([#7](https://github.com/namu112358/ts-standard/issues/7)) ([db482ac](https://github.com/namu112358/ts-standard/commit/db482ace1d1a32470c745ef8fb0c905e38912f6f))

## 1.0.0 (2026-12-21)


### 機能

* TypeScript の検査の道具の共有設定を npm のパッケージで出す ([#1](https://github.com/namu112358/ts-standard/issues/1)) ([8be0fba](https://github.com/namu112358/ts-standard/commit/8be0fba77f6b97ce32299d002edde442aa23b5da))
