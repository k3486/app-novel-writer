# 設計
## 方針
1. 元を断つ: merge・タグを tasklist のチェック項目にしない（タグが版の記録）
2. 混ぜる: 記録だけの PR・コミットは作らず、次の作業の PR に入れる
3. コミットを分ける: 記録と本体を別コミットにする
## 変更するファイル
- `.claude/rules/working-rules.md`、`.claude/skills/steering-close/SKILL.md`、`.steering/README.md`、`.claude/TEMPLATE_CHANGELOG.md`
## 決めたこと（理由つき）
- 3点セットで行う（上司決定）。コミットを分けるのは、差分を読みやすくし、本体だけ revert しても記録が消えないため
- main への記録だけの直接 push は採らない（自動判定に拒否される・確認を経ない変更の道になる）
