# 要件定義スキル・クラウド配備ルール・ワークフロー型の最小対応（v0.5.0）

元の案: [ideas/20261114-deploy-roadmap.md](../../ideas/20261114-deploy-roadmap.md)

## 目的
アプリを作り始めるときに「何を作るか・どこに置くか・いくらまでか」を最初に決められるようにし、クラウドに載せる前の費用と秘密情報の決まりをルールとして用意する。

## やること
- `/requirements` スキル（`.claude/skills/requirements/SKILL.md`）。質問は design.md の 11 項目。結果を `docs/requirements.md`（アプリ側で作る）に書き、最初の steering の作業案まで提案する
- `.claude/rules/cloud-deploy.md`（費用と秘密情報のルール。`paths:` で配備関連のファイルを触るときだけ読み込む）
- `working-rules.md` に 1 行（クラウド配備は `/deploy-*` から始め、使わない場合も Secret 方針と費用確認を先に提案する）
- ワークフロー型の最小対応: `backend/CLAUDE.md` に `app/jobs/` の置き場と書き方、`Makefile` に `make job NAME=<名前>`
- `docs/architecture.md` の無料枠・本番 DB の記述を事実に直す
- 参照の追記: `documents.md`（`docs/requirements.md` の役割）、`docs-sync`・`steering-start` スキル、`CLAUDE.md.jinja`（「最初に読む」）に各 1 行
- `.claude/TEMPLATE_CHANGELOG.md` に v0.5.0 を書く（前回の追記「メール確認は clone した他アプリでも」も含める）。`.claude/README.md` の更新
- `check_template.sh` に検査を追加

## やらないこと
- `/deploy-aws`・`/deploy-databricks`（v0.6.0 以降）、定期実行の仕組み・専用スキル、画面なしアプリの出し分け、`frontend/` を消す対応
- `docs/requirements.md` の空の雛形を配ること（スキルがアプリ側で作る）
- コミット・push・タグ付け（上司の指示があるときだけ）

## 完了条件
- 生成したアプリに `requirements` スキルと `cloud-deploy.md` があり、`make help` に `job` が出る。`make job NAME=<存在しない名前>` が分かりやすいエラーで失敗する
- v0.4.0 からの更新で衝突が残らず、アプリが足した `app.mk`・`infra/x` も残る（既存の検査）
- 変更履歴 v0.5.0 があり、消したファイルの記載漏れがない
- `./scripts/check_template.sh` が成功する
- 実地確認: 生成アプリで `/requirements` を 1 回通し、`docs/requirements.md` と最初の steering ができること（上司または Claude の対話確認。自動化しない）
