# 構成（現在）

> **今の構成だけ**を書く。変わったら書き換える。最終更新: 2027-01-01

## 全体
```
ブラウザ ──> Vite dev server :5173 ──(/api/* を転送)──> FastAPI :8000 ──> SQLite (data/app.db)
                  └─ 画面は novels/（Markdown・YAML・JSON）をビルド時に取り込む。API は呼ばない
```
- 閲覧画面は API も DB も使わない。`make` の開発環境に FastAPI は残っているが、画面からは `/api/health` も呼んでいない
- 開発中は Vite のプロキシで同一オリジンになるため CORS は設定していない
- 本番の配備先・DB は未定（要件定義 `docs/requirements.md` で決める）。配備するときは静的ファイル（frontend/dist）と API を同一オリジンで配信する想定

## バックエンド
- `app/main.py` の `create_app()` が `app/api` のルーターを登録
- 依存方向: `api → services → models / db`
- 設定は `app/config.py`（環境変数のみ）。DB セッションは `Depends(get_session)`
- テストはメモリ上の SQLite に差し替えて実行

## フロントエンド
- `src/features/novels/`: 閲覧画面の一式。`data.ts` が `novels/**` を `import.meta.glob` で取り込み、`parse.ts`（`buildNovels`）が型つきの `Novel` に変える。画面（`pages/`）は読み込み済みの `Novel` だけを見る
- ルーティングは `react-router` のハッシュ方式（`src/App.tsx`）
- 続き位置・文字サイズは `storage.ts`（localStorage。使えなくても動く）
- 設定資料は `react-markdown`＋`remark-gfm`、本文のルビは自前の `RubyText`
- テーマは端末のライト／ダーク設定に追従（`main.tsx` が `.dark` を付け外し。配色は `index.css`）
- `src/lib/api.ts`（`/api/*` 呼び出し）は今は使っていない
- 書体は `@fontsource/noto-serif-jp`（400・600）を同梱し、外部 CDN は使わない。文字の範囲ごとに分割されていて、表示に使う分だけ読み込まれる（本文の1画面でおよそ30ファイル・1MB 前後、以後はキャッシュ）。一覧の表紙は画像でなく CSS の縦書きで描く（`common.tsx` の `BookCover`）
- UI は Tailwind v4 ＋ shadcn/ui（`src/components/ui/`）

## 執筆（ワークフロー型）
- ルールは `novels/WRITER.md`（執筆時の `CLAUDE.md` 相当）と `novels/_shared/`（記法・採点基準・共通の表記ゆれ辞書 `prh.yml`）。開発用の `CLAUDE.md` は執筆に持ち込まない
- 統括（メイン）がスキルを実行し、役割（`.claude/agents/novel-*.md`）に作業を任せる。サブエージェントは別のサブエージェントを呼べないため、起動・採点の集計・公開は統括が行う
  - スキル: `/novel-new`（新作の立ち上げ。手動のみ）・`/novel-run`（1話を書いて公開）・`/novel-feedback`（感想の取り込み）
  - 役割: `novel-lore`（原作者。作風ガイドと「原作者」観点の採点）・`novel-setting`・`novel-plotter`・`novel-writer`（本文）・`novel-reviewer-consistency`・`novel-reviewer-prose`。役割は `omitClaudeMd: true` で開発用ルールを読まない。校正役は読み取り専用
- 1話の流れ: プロット → 下書き（`novels/<slug>/drafts/`、git 管理外）→ textlint → 3観点の校正（並行）→ 修正（最大2回）→ 全観点 4 以上なら `episodes/` へ公開、未達なら `logs/` に持ち越しを記録
- textlint は `textlint/`（`node textlint/run.mjs <slug>`）。共通辞書と小説ごとの辞書（`novels/<slug>/prh.yml`）を合わせた設定を毎回作る。会話の文体混在・ら抜き・文長などは小説向けに緩めてある（設定は `run.mjs`）
- 原稿の形式は `docs/spec.md`。閲覧画面が読めない形式のファイルは、パスつきのエラーで `make test` が止まる

## 決めた理由
| 決定 | 理由 |
|---|---|
| FastAPI | 非同期 I/O（スクレイピング等）と相性がよく、型から OpenAPI を生成できる |
| uv | 高速・lockfile で再現性が高い |
| SQLite | ローカル・個人用には十分。ファイルに書く方式なので Lambda などにはそのまま載らない。本番の DB はアプリごとに要件定義で決める（SQLModel 経由なので PostgreSQL へは移行しやすい） |
| Vite + React + TS | 静的ファイルとして出力でき、S3 などに置いて少額で公開しやすい（S3 は恒久的な無料枠ではない） |
| oxlint | Vite の標準。ESLint より高速で設定が少ない |
| 秘密情報は環境変数 | ローカル（.secrets/.env）と AWS（SSM Parameter Store）でコードを変えずに済む |
| Alembic は未導入 | テーブルを初めて作るときに導入する |
| 種類は Web 型＋ワークフロー型 | 閲覧は読むだけの静的サイト、執筆は Claude Code の定期実行（`docs/requirements.md`） |
| 配備先は当面ローカル | 軌道に乗ってから AWS を判断する。静的ファイルだけで動く作りにして移しやすくする |
| ハッシュ方式のルーティング | S3 などの静的配備で、サーバー側の転送設定を要らなくするため |
| 原稿を全部バンドルに含める | 読むだけ・個人用で最も単純。話が増えて重くなったら小説ごとの遅延読み込み（`import.meta.glob` を eager にしない）へ変える |
| 役割ごとに `omitClaudeMd` | 開発用ルール（「上司」「PR」など）が小説の本文・設定に混ざるのを防ぐ |
| 下書きは `drafts/`（git 管理外） | 未達の本文が公開用の場所に残らず、二重公開も防げる |
| textlint を `make lint` に入れない | 小説の文体指摘でコードの検証が止まらないようにする（執筆の途中で統括が呼ぶ） |
| DB は使わない | 原稿・設定は Git の Markdown が正本。読むだけなのでビルド時に取り込めば足りる |
