# タスク
- [x] 確認: `disable-model-invocation` の公式の設定名、AWS の OIDC・CloudFront Free プランの最新の手順
- [x] `deploy-aws` スキルを作成
- [x] `.claude/README.md` に案内を追記
- [x] `check_template.sh` に検査を追加し、`./scripts/check_template.sh` を通す
- [x] 変更履歴 v0.6.0
- [x] `/verify`（check_template.sh）と `/steering-close`
- [ ] （次にやること）実アプリで配備を 1 周し、結果を v0.7.0 へ反映

## 次にやること
- v0.5.1 の PR #14 の merge（上司）を待ち、このブランチを main に合わせて PR を作る → merge（上司）→ タグ v0.6.0
- 実アプリ（候補 app_personal_asset）で `/deploy-aws` を 1 周し、結果を v0.7.0 へ反映（次にやること。記録は ideas/20261114-deploy-roadmap.md）

## 中断メモ（どこまで進んだか・気になっている点）
- 2026-11-14: steering 作成。実装は未着手
- 2026-11-14: 公式の情報で未決を確認し design.md に反映。SKILL.md・.claude/README.md・変更履歴 v0.6.0・check_template.sh の検査を追加し、`./scripts/check_template.sh` が成功（v0.5.0・v0.4.0・v0.3.0 からの更新を含む）。未コミット
- 気になっている点: CloudFront 定額 Free プランの上限超過時の挙動・IaC 対応、`AWS::Budgets::Budget` の書き方、拇印の要否、`make deploy` を `gh workflow run` で起動する案は未確認（スキルに「着手時に確認」「推測」と明記）
- 振り返り: 仕様（design.md）の `app/config.py` は実際には `backend/app/config.py` だったため、スキルでは実在のパスで書いた
