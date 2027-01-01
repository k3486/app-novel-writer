# 設計
## 方針
- 統括（メイン）が `/novel-run` を実行し、作業は役割（サブエージェント）に任せる。サブエージェントは別のサブエージェントを起動できないため、起動・進行管理・採点の集計・公開は必ず統括が行う
- 役割は `omitClaudeMd: true` で開発用の `CLAUDE.md` とルールを読ませず、`novels/WRITER.md` を読ませる（開発の作法が小説に混ざらないように）。統括も `/novel-run` の冒頭で WRITER.md を読む
- 正本は Git 上のファイル。状態を別ファイルに持たない（次の話の番号は `episodes/` と `logs/` から毎回決める）
- 権限は役割ごとに絞る（校正は読み取りだけ、書き込みは設定・プロット・執筆・原作者のみ）

## 役割（`.claude/agents/`）
| 名前 | 担当 | モデル | 道具 | 出力 |
|---|---|---|---|---|
| novel-lore | 原作者。原作の調査・作風ガイド作成（`author.md`）と、毎話の「作風・口調」の校正 | opus | Read, Write, Edit, Glob, Grep, WebSearch, WebFetch | author.md、校正結果 |
| novel-setting | 設定（登場人物・世界観） | sonnet | Read, Write, Edit, Glob, Grep | characters.md、world.md |
| novel-plotter | プロット担当。全体構成と、今話の構成案、伏線表の更新 | sonnet | Read, Write, Edit, Glob, Grep | plot.md、今話の構成案（統括へ返す） |
| novel-writer | 執筆。本文のみを書く | opus | Read, Write, Edit, Glob, Grep | `drafts/NNN.md` |
| novel-reviewer-consistency | 整合性の校正（設定・過去話・伏線との矛盾） | sonnet | Read, Glob, Grep | 採点と指摘 |
| novel-reviewer-prose | 文章・読者目線の校正（読みやすさ・テンポ・感情の流れ。textlint の結果も踏まえる） | sonnet | Read, Glob, Grep | 採点と指摘 |

校正の出力は共通: 先頭に `SCORE: n`（1〜5）、続けて指摘（場所・問題・直し方）。統括が機械的に読み取れる形にする。

## 1話の流れ（`/novel-run <slug>`）
1. 次の話の番号 N を決める: `episodes/` に無く、`logs/` に「公開済み」が無い最小の番号（持ち越しの回は同じ番号を書き直す。既に `episodes/NNN.md` があれば二重に公開しない）
2. プロット担当 → 今話の構成案（`lessons.md` と過去の持ち越し理由を必ず読ませる）
3. 執筆 → `drafts/NNN.md`（`drafts/` は git 管理外）
4. `make lint-novel` で textlint。指摘は執筆担当が直す
5. 校正3並列（原作者・整合性・文章）。観点ごとの採点
6. 全観点 4 以上 → 公開。未達 → 指摘を執筆担当に渡して修正し、5 に戻る（最大2回）
7. 公開: `drafts/NNN.md` を `episodes/NNN.md` に（frontmatter: title・date）、`logs/NNN.json`、`lessons.md` 追記、`plot.md` の伏線表更新。最終話なら `novel.yaml` の `status` を `completed` に
8. 未達のまま2回修正した場合: 公開せず `logs/NNN.json` に `result: carried_over` と理由を書く。失敗（途中で終わった等）は `failed`
- 日付は実行日（日本時間）

## ログの形式
`docs/spec.md` の `logs/NNN.json` のとおり。`scores` のキーは固定: 「原作者」「整合性」「文章」。

## textlint（`textlint/`）
- `textlint/package.json`（textlint 16、preset-japanese、prh、ja-no-orthographic-variants、ja-no-mixed-period、filter-rule-comments）。`make setup-novel` で入れる（`app.mk`）
- `textlint/run.mjs <slug> [ファイル...]`: 共通辞書（`novels/_shared/prh.yml`）と小説ごとの辞書（`novels/<slug>/prh.yml`）を合わせた設定を作って実行する（prh は設定ごとに辞書を固定するため）。`make lint-novel N=<slug>` から呼ぶ
- 小説向けの緩和（会話の文体混在・感嘆符・文長など）は実装時に、ダミー原稿で実際の指摘を見て決め、ここに書く
- `make lint` には含めない（公開済み本文の文体指摘でコード検証が止まらないように）

## 変更するファイル
- 追加: `novels/WRITER.md`、`novels/_shared/`、`.claude/agents/novel-*.md`（6）、`.claude/skills/novel-*/SKILL.md`（3）、`textlint/`、`app.mk`（make 目標）、`.gitignore`（`novels/*/drafts/`、`textlint/node_modules/`）
- 更新: `docs/architecture.md`（執筆の構成）、`CLAUDE.md`（textlint のコマンド）
- 閲覧画面: 変更しない

## 決めたこと（理由つき）
- 役割ごとに `omitClaudeMd: true`: 開発用ルール（「上司」「PR」等）が小説の執筆に混ざるのを防ぐ
- 校正は読み取り専用: 校正担当が本文を勝手に直すと、採点と修正の責任が曖昧になる
- 下書きは `drafts/`（git 管理外）: 未達の本文が公開用の場所に残らず、二重公開もしない。持ち越しの回は書き直す
- textlint を `make lint` に入れない: 小説の文体指摘でコードの検証が止まるのを避ける（執筆の途中で統括が呼ぶ）

## 未決
- textlint の緩和する規則の一覧（実装時にダミー原稿で確認して決める）
- 利用枠の測り方（M3b でステータスラインの5時間枠の消費率を前後で比べる）
