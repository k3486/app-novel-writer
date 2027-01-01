# タスク
- [x] 確認: rules の `paths:` の書式、禁止リソース例の料金
- [x] `requirements` スキルを作成
- [x] `cloud-deploy.md` を作成し、`working-rules.md` に 1 行追加
- [x] `documents.md`・`docs-sync`・`steering-start`・`CLAUDE.md.jinja` に参照を追記
- [x] `backend/CLAUDE.md` に `app/jobs/`、`Makefile` に `make job`
- [x] `docs/architecture.md` の記述を修正
- [x] `TEMPLATE_CHANGELOG.md`（v0.5.0）と `.claude/README.md` を更新
- [x] `check_template.sh` に検査を追加し、`./scripts/check_template.sh` を通す
- [x] `/verify`（check_template.sh）と `/steering-close`
- [ ] 実地確認: 更新後のアプリで `/requirements` を 1 回通す。アプリ側 PR の CI が緑（上司）

## 次にやること
- PR を merge（上司）→ タグ v0.5.0 → app_personal_asset の更新 PR。更新後に `/requirements` を 1 回通し、直す点があれば v0.5.1

## 中断メモ（どこまで進んだか・気になっている点）
- 2026-11-14: steering 作成。実装は未着手
- 2026-11-14: 実装を一通り反映。`paths:` は公式文書（code.claude.com/docs/en/memory）で YAML のリストかカンマ区切りの文字列と確認し、既存の `documents.md` と同じリスト形式にした。料金は AWS 公式の料金ページで確認し、目安を cloud-deploy.md に書いた
- 2026-11-14: `./scripts/check_template.sh` 成功（v0.4.0 からの更新も衝突なし）。検査に requirements スキル・cloud-deploy.md の存在と paths、docs/requirements.md を配らないこと、make help の job、make job の失敗時の表示と実行を追加
- 解決: `/deploy-*` が未作成なのに名前を出していた点は、「配備用スキル（`/deploy-*`）があればそこから。無い・使わない場合も確認を先に提案」に文言を直した（v0.6.0 後も書き直し不要）
