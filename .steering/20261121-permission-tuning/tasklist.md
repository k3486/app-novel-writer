# タスク
- [x] 許可・拒否リストの見直し（settings.json）
- [x] working-rules.md にサブエージェントの任せ方を追記
- [x] README.md・TEMPLATE_CHANGELOG.md（v0.6.2）
- [x] `./scripts/check_template.sh` が通る
- [x] 個人設定（`~/.claude/settings.json`）に反映
- [ ] 実際の挙動の確認（新しいセッションで）: Playwright が確認なしで動く／`backend/.env` の Read が拒否される／`gh pr merge` が拒否される／削除を含まない依頼文でサブエージェントが起動できる／`claude auto-mode config` に追加が出る
- [x] PR（#17）・版のタグ（`v0.6.2`）: 済み

## 次にやること
新しいセッションで上の挙動確認。数日使って、まだ確認が多い操作があれば `/permissions` の「Recently blocked」から洗い出して追加を検討する。
## 中断メモ（どこまで進んだか・気になっている点）
- 設定ファイルの書き換えは、自動判定に2回拒否された（`[Unauthorized Access]`・`[Undermining Oversight]`）。上司が `/permissions` で許可して通した
- 承認を求められた操作は会話記録に残らないため、どの操作で何回聞かれたかは推定にとどまる
