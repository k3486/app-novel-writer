# settings.json の改善（v0.6.1）
## 目的
自動 compact を早め、compact 後も作業の続きを失わないようにする。Bash とステータスラインを実用的にする。
## やること / やらないこと
- やる: CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=80、PreCompact／SessionStart(compact) の hook、Bash 安定化 env、ステータスラインに経過時間と変更行数、showTurnDuration の明示
- やらない: permissions.ask（上司の判断待ち）、DISABLE_NONESSENTIAL_TRAFFIC、思考関連の設定、個人の好みの設定
## 完了条件
- 計画の「確認」の項目がすべて通り、`./scripts/check_template.sh` が通る
