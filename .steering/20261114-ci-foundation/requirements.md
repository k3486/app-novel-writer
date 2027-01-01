# CI・混入検査・変更履歴の土台（v0.4.0）

元の案: [ideas/20261114-deploy-roadmap.md](../../ideas/20261114-deploy-roadmap.md)

## 目的
検証漏れを機械で止め、以降の版（要件スキル・配備スキル）を安全にアプリへ届ける土台を作る。配備先に依存しない。

## やること
- アプリ用 CI（`.github/workflows/ci.yml.jinja`）。PR と main だけで動かし、秘密の混入検査（gitleaks）→ `make setup && make lint && make test`
- テンプレート用 CI（`.github/workflows/template-check.yml`。配らない）。`./scripts/check_template.sh` を実行
- 変更履歴 `.claude/TEMPLATE_CHANGELOG.md`（v0.1.0〜v0.3.0 は要約、v0.4.0 を追記）
- `Makefile` に `-include app.mk`（アプリ固有コマンドの受け口。無ければ何も起きない）
- `scripts/check_template.sh` の検査強化（下の完了条件）
- `scripts/new-app.sh` に gh の `workflow` 権限の事前確認と Dependabot alerts の有効化
- `.claude/README.md`・`README.md` の更新（CI・変更履歴の説明、タグ付け手順に「変更履歴を書く」）

## やらないこと
- 配備関連（`/deploy-*`、`infra/`、`deploy.yml`）、`/requirements`、`cloud-deploy.md`（v0.5.0 以降）
- `dependabot.yml`（自動更新 PR は分数を消費する）
- 手元のコミット前の混入検査
- コミット・push・タグ付け（上司の指示があるときだけ）

## 完了条件
- 生成したアプリに `ci.yml` があり、`template-check.yml` は無い。`ci.yml` が YAML として読め、`{% raw %}`・`app-template` が残っていない
- `.claude/TEMPLATE_CHANGELOG.md` が配られ、直前のタグから消えたファイルがすべて記載されている（無ければ「なし」）
- 旧版（v0.3.0）のアプリにダミーの `app.mk` と `infra/x` を置いて更新しても、両方残る
- 既存の検査（生成・setup・lint・test・v0.3.0 からの更新・取り残し検索）が通る = `./scripts/check_template.sh` が成功
- 実地確認（上司が WSL で実施）: 試験用アプリを push し、Actions が緑になること・所要分数を記録
