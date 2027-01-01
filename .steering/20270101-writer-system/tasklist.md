# タスク
- [x] textlint 導入（`textlint/`・`make setup-novel`・`make lint-novel`）と、ダミー原稿での動作確認・緩和する規則の決定
- [x] `novels/WRITER.md`・`novels/_shared/style-rules.md`・`novels/_shared/prh.yml`
- [x] 役割6つ（`.claude/agents/novel-*.md`）
- [x] スキル3つ（`/novel-new`・`/novel-run`・`/novel-feedback`）
- [x] `.gitignore`、`app.mk`、`CLAUDE.md`・`docs/architecture.md` の更新
- [x] 校正役2つの動作確認（汎用エージェント経由。形式・判定とも想定どおり）
- [x] 役割（`.claude/agents/`）が Claude Code に認識されることの確認（再起動後。novel-reviewer-prose を呼んで応答を確認。他の5役は一覧に出ることのみ確認）
- [x] `/verify`（lint・test 通過、`make lint-novel N=sample-long` も指摘なし）
- [x] 上司に報告して止まる → `/steering-close`

## 次にやること
- 上司の指示でコミット・PR（記録は本体と同じ PR に入れる）→ merge 後に M3b（`first-novel`: お題の決定・新作の立ち上げ・1話の完走）へ

## 中断メモ（どこまで進んだか・気になっている点）
- `.claude/agents/` を今回のセッション中に初めて作ったため、役割（サブエージェント）はこのセッションでは認識されなかった（`Agent type not found`）。スキルは認識された。再起動後は認識され、novel-reviewer-prose の起動を確認済み
- textlint の緩和: no-mix-dearu-desumasu・no-dropping-the-ra を無効、max-ten=5、sentence-length=140。会話文の句点・三点リーダー・ダッシュ・ルビは共通辞書 `novels/_shared/prh.yml` で検査
- 校正役の試運転: 整合性は3点（ダミー第2話の伏線が本文に出ていない不整合を検出）、文章は2点（約500字で 3,000〜4,000字に大幅に不足）。ゲートは機能する。本物の原稿は約3,000〜4,000字を書く必要がある
- 整合性・文章の校正は採点が厳しめに出る。M3b で実際の1話を通して、修正2回で通るか・利用枠の消費を確かめる
- textlint の依存に moderate の警告が2件（開発ツールのみ。未対応）
- 計画は上司が了承済み（2027-01-01）。お題は未定のためダミー（M3b で著作権切れの原作を使う案を出す）
- 前の PR #3（vite 更新・NOVELS 表記）は上司の merge 待ち（この作業とは独立）
