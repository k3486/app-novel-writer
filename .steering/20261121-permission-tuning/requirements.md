# 権限の整理（v0.6.2）
## 目的
サブエージェントの起動拒否と、Playwright・Open changes などの細かい確認を減らす。許可リスト・拒否リストを見直す。
## やること / やらないこと
- やる: 許可・拒否リストの見直し、サブエージェントの任せ方のルール化、auto mode の個人設定の手順化
- やらない: ask（毎回確認）リストの作成、`git *`・`gh *` など広い許可、`WebFetch` の許可
## 完了条件
- `./scripts/check_template.sh` が通る
- 個人設定（`~/.claude/settings.json`）に反映済み
