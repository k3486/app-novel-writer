---
paths:
  - "ideas/**"
  - ".steering/**"
  - "docs/**"
---

# ドキュメント運用（ideas / .steering / docs を触るとき）

## ideas
- 1案1ファイル `ideas/YYYYMMDD-<名前>.md`。書式は `ideas/README.md`（残すタイミングは `working-rules.md`）
- 状態（検討中／採用／不採用＋理由）を必ず書く

## .steering
- 作業ごとに `.steering/YYYYMMDD-<作業名>/` を作り、`requirements.md`・`design.md`・`tasklist.md` を置く。書式は `.steering/README.md`
- タスクが終わるたびに `tasklist.md` にチェックを付ける
- 中断するとき・会話が長くなりそうなときは「次にやること」「中断メモ」を更新する
- 作業が終わったら `history.md` に1行追記する（追記のみ・書き換えない）

## docs
- `docs/` は現在の仕様だけを要約する（履歴は書かない）。仕様を変えたら同じ作業の中で更新する
- `docs/requirements.md` はアプリ全体の要件（目的・種類・範囲・配備先・月額上限などの前提・最初のリリースの範囲）。`/requirements` で作り、前提が変わったら直す。`docs/spec.md` は実装済みの現在の仕様だけ（予定は requirements に書く）
- 古くなった記述・使われない文書は残さない。同じ内容を複数の場所に書かない
