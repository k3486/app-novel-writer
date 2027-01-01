# /deploy-aws 試行版（v0.6.0）

元の案: [ideas/20261114-deploy-roadmap.md](../../ideas/20261114-deploy-roadmap.md)

## 目的
ローカルで作ったアプリをクラウド（AWS）へ移すときに、費用と秘密情報のガードを必ず効かせた手順を、移行時にだけ呼ぶスキルとして用意する。ファイルの完成形は実アプリで動かしてから固めるため、今回は手順とガードが中心の「試行版」。

## やること
- `.claude/skills/deploy-aws/SKILL.md`（共通）。人が `/deploy-aws` と打ったときだけ動く設定にする（`disable-model-invocation` の設定名は公式文書で確認）
- 手順骨子（design.md）。Secret 方針の確認を最初の必須手順にする
- `.claude/README.md` にスキルと、止めている aws-docs MCP の有効化の案内を追記
- `.claude/TEMPLATE_CHANGELOG.md` に v0.6.0 を書く
- `check_template.sh` に検査を追加（スキルが配られること、配備用ファイル `infra/`・`deploy.yml` が配られていないこと）

## やらないこと
- 配備用ファイル（`infra/`、`deploy.yml`、`app.mk` の配備コマンド）を先に配ること
- `settings.json` を Claude が書き換える手順（MCP の有効化は案内のみ）
- 実アプリでの配備（次にやること）、確定版 v0.7.0、`/deploy-databricks`
- コミット・push・タグ付け（上司の指示があるときだけ）

## 完了条件
- 生成アプリに `deploy-aws` スキルがあり、`disable-model-invocation: true`（または公式の正しい設定）が入っている。`infra/`・`deploy.yml` は配られない
- 手順に、Secret 方針の必須化、予算アラート先行、禁止リソース、OIDC、破棄手順、月額見積もりの了承が含まれる
- `./scripts/check_template.sh` が成功する。変更履歴 v0.6.0 がある
- 実地確認は、実アプリでの配備 1 周（次にやること）で行う
