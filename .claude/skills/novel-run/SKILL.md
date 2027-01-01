---
name: novel-run
description: 小説を1話書いて公開する。プロット → 執筆 → textlint → 原作者・整合性・文章の3観点の校正（全観点4以上で公開、修正は最大2回）→ 公開またはログに持ち越しを記録する。定期実行、または「小説を1話書いて」と言われたときに使う。引数は小説の slug（省略時は最も更新が古い連載中の1本）。
argument-hint: "[slug]"
---

# novel-run（1話を書いて公開する）

最初に `novels/WRITER.md` と `novels/_shared/style-rules.md` を読む（開発用の `CLAUDE.md` の作法は小説に持ち込まない）。**あなたは統括**。進行・採点の集計・公開の判断・ログの記録は自分で行い、本文の作業は役割（サブエージェント）に任せる。サブエージェントは別のサブエージェントを呼べないので、すべての起動は統括が行う。
1回の実行で書くのは**1本の小説の1話だけ**。

## 0. 準備
1. 日付: `TZ=Asia/Tokyo date +%F`（日本時間）を実行日とする
2. 対象の小説（`$ARGUMENTS`）を決める。省略時は、`novel.yaml` が `status: serializing` の小説のうち、最新の公開日（`episodes/` の最新の `date` と `logs/` の最新の `date` の遅いほう）が最も古い1本（同じなら slug 順）。連載中が無ければ「対象なし」と報告して終える
3. `novel.yaml`・`author.md`・`characters.md`・`world.md`・`plot.md`・`lessons.md`、公開済みの `episodes/*.md`、`logs/*.json` を読む。`author.md`・`plot.md` が無ければ（`/novel-new` が未完了）`failed` 扱いで終える
4. **次の話番号 N** を決める: `episodes/NNN.md` が無く、`logs/NNN.json` が `published` でない最小の正の整数。同じ日にすでに第N話を公開していたら、何もせず終える（**二重公開しない**）
5. 最終話かどうかは `plot.md` で判断する（短編の最後・連載の完結回）

## 1. プロット
`novel-plotter`（EPISODE）に、slug・N・実行日・`lessons.md` と直近の `logs/*.json` の持ち越し理由を踏まえることを渡し、今話の**構成案**を返させる。構成案が `episode_length` に収まらない・前話と繋がらないと感じたら、差し戻して直させる（1回まで）。

## 2. 執筆
`novel-writer`（DRAFT）に、構成案・実行日・N を渡し、`novels/<slug>/drafts/NNN.md` を書かせる。

## 3. 機械校正
`make lint-novel N=<slug> F=novels/<slug>/drafts/NNN.md` を実行する。指摘（error）があれば、`novel-writer`（REVISE）に指摘をそのまま渡して直させ、clean になるまで繰り返す（**この機械校正の直しは、下の「修正回数」に数えない**。ただし3回直しても clean にならないときは、指摘を `logs` の `note` に書いたうえで校正に進む）。

## 4. 校正（3観点を並行）
`novel-lore`（REVIEW）・`novel-reviewer-consistency`・`novel-reviewer-prose` を**同時に**起動する（1つのメッセージで3つ）。各自に、slug・N・対象ファイル・構成案・（prose には）textlint の結果を渡す。
返答の1行目 `SCORE: n` を読み取る。読み取れない・1〜5以外の返答は、その役割をもう一度呼ぶ（1回まで。それでも駄目なら `failed`）。

## 5. 判定
- 3観点とも **4以上** → 公開（手順6へ）
- どれかが 3以下 → 修正回数が 2 未満なら、3つの観点の指摘を1つにまとめて `novel-writer`（REVISE）に渡す。直ったら 3 → 4 をやり直す（修正回数 +1）
- 修正回数が 2 になってもなお 3以下が残る → **持ち越し**（手順7へ）。本文は公開しない

## 6. 公開（全観点 4 以上）
1. `drafts/NNN.md` を `episodes/NNN.md` に移す（`mv`。`episodes/` が無ければ作る）。frontmatter の `date` が実行日であることを確認する
2. `logs/NNN.json` を書く（`logs/` が無ければ作る）:
   `{"episode":N,"date":"<実行日>","result":"published","rounds":<修正回数>,"scores":{"原作者":n,"整合性":n,"文章":n},"note":"<修正した点・気づき>"}`（日本語は `ensure_ascii` せずそのまま書く）
3. `lessons.md` に「次に活かすこと」を1〜3行追記する（`- 第N話: ……`。採点が4だった観点の指摘・繰り返された指摘を優先）
4. `novel-plotter`（UPDATE）に公開した話の内容を渡し、`plot.md` の伏線表と見取り図を更新させる。新しい設定が出たなら `novel-setting`（UPDATE）にも渡す
5. 最終話なら `novel.yaml` の `status` を `completed` にする
6. `make test` を実行し、画面が原稿を読める形式であることを確認する（失敗したら原因を直す。直せなければ公開を取り消して `failed` にする）

## 7. 持ち越し・失敗
- **持ち越し**: `logs/NNN.json` に `result: "carried_over"`・最終の採点・`rounds: 2`・`note`（どの観点がなぜ届かなかったか、次に直すこと）を書く。`lessons.md` に同じ内容を追記する。`drafts/NNN.md` は残してよい（次回は同じ N を**書き直す**）
- **失敗**（途中で打ち切られた・道具が使えない・形式エラーが直せない等）: `logs/NNN.json` に `result: "failed"`・`note`（何が起きたか）を書く。自動でやり直さない
- 実行環境に `ANTHROPIC_API_KEY` があると従量課金になる。気づいたら作業を止めて報告する

## 8. 報告
次を簡潔に報告する: 小説・話番号・結果（公開／持ち越し／失敗）・採点・修正回数・直した主な点・オーナーに確認してほしい点・利用枠の目安（気づいた範囲）。コミットは `WRITER.md` §2 に従う（オーナーの指示か定期実行のときだけ）。

## 禁止事項
- `novels/` の外のファイルを変更すること
- 採点を満たさない原稿を公開すること。採点を書き換えること
- 校正の役割に本文を直させること（直すのは `novel-writer` だけ）
- 同じ話の二重公開、1回の実行で複数話を書くこと
