# 設計
## 方針
計画: ~/.claude/plans/setting-json-claude-autocompact-pct-structured-cascade.md
## 変更するファイル
.claude/settings.json、.claude/hooks/precompact.sh、.claude/hooks/post-compact-context.sh、.claude/statusline.sh、.claude/rules/working-rules.md（§4に一文）、.claude/TEMPLATE_CHANGELOG.md
## 決めたこと（理由つき）
- compact は 80%: 精度が落ちる前に要約するため
- 金額は statusline に出さない: 定額契約では意味が薄いため
