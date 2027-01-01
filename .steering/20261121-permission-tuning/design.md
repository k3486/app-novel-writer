# 設計
## 方針
- 許可に無い操作は auto mode の自動判定を通り、遅く、拒否もある（3連続・20回で確認に戻る）。確実に効く許可リストを先に整える
- 判定への許可（`autoMode`）と `defaultMode: "auto"` はプロジェクトの設定から効かない。個人設定で行い、手順を README に残す
## 変更するファイル
`.claude/settings.json`・`.claude/rules/working-rules.md`・`.claude/README.md`・`.claude/TEMPLATE_CHANGELOG.md`、個人設定 `~/.claude/settings.json`
## 決めたこと（理由つき）
- Playwright・context7・brave-search を許可: 判定を通る回数が最も多かった（会話記録で Playwright 約350回）。手元の確認用ブラウザのため許容
- `.env` の拒否を `**/` 付きに: 直下だけでは `backend/.env` が漏れる
- `gh pr merge`・強制 push などを拒否: merge は上司が行う決まり、履歴の上書きは取り返しがつかない
- サブエージェントの依頼文に削除・上書き・リモート操作を入れない: 起動前に依頼文を判定されるため
