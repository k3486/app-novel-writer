# writer-system（M3a 執筆の仕組み）
## 目的
Claude Code が小説を書くための仕組み一式（ルール・役割・スキル・機械チェック・品質ゲート）を作る。実際の新作の立ち上げと1話の完走は次の作業（M3b `first-novel`）で行う。
元の案: `ideas/20270101-novel-writer.md`（M3）。要件: `docs/requirements.md`

## やること / やらないこと
- やること
  - `novels/WRITER.md`（執筆時の CLAUDE.md 相当）と `novels/_shared/style-rules.md`（記法・共通の校正基準）
  - 役割（`.claude/agents/novel-*.md`）: 原作者・設定・プロット・執筆・整合性の校正・文章の校正
  - スキル（`.claude/skills/`）: `/novel-new`（新作の立ち上げ）・`/novel-run`（1話を書く）・`/novel-feedback`（感想の取り込み）
  - textlint の導入（`textlint/`）と `make lint-novel`。小説向けに緩めた設定と、共通の表記ゆれ辞書（prh）
  - 品質ゲート（観点ごと5段階、全観点4以上で公開、修正は最大2回、未達は持ち越し）の手順化と、`logs/NNN.json` の出力仕様
- やらないこと
  - 実際のお題での新作立ち上げ・1話の執筆（M3b）
  - 定期実行・自動マージ（M4）
  - 閲覧画面の変更（ログ画面の「基準 4」はこの作業と値をそろえるだけ）

## 完了条件
- 各ファイルが揃い、`make lint && make test` が通る
- textlint が、ダミー原稿の本文に対して動く（`make lint-novel`）
- 役割ファイル・スキルが Claude Code に認識される（`/novel-new` などが一覧に出る）
- 手順書として読んで矛盾がない（役割の入出力・ファイルの置き場・ログの形式が `docs/spec.md` の原稿形式と一致する）
- 上司に報告して止まる（M3b に進む前に確認を取る）
