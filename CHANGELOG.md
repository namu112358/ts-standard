# Changelog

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
