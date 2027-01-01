# 構成（現在）

> **今の構成だけ**を書く。変わったら書き換える。最終更新: 2026-11-14

## 全体
```
ブラウザ ──> Vite dev server :5173 ──(/api/* を転送)──> FastAPI :8000 ──> SQLite (data/app.db)
```
- 開発中は Vite のプロキシで同一オリジンになるため CORS は設定していない
- 本番の配備先・DB は未定（要件定義 `docs/requirements.md` で決める）。配備するときは静的ファイル（frontend/dist）と API を同一オリジンで配信する想定

## バックエンド
- `app/main.py` の `create_app()` が `app/api` のルーターを登録
- 依存方向: `api → services → models / db`
- 設定は `app/config.py`（環境変数のみ）。DB セッションは `Depends(get_session)`
- テストはメモリ上の SQLite に差し替えて実行

## フロントエンド
- `src/lib/api.ts` 経由で `/api/*` を呼ぶ
- UI は Tailwind v4 ＋ shadcn/ui（`src/components/ui/`）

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
| DB は使わない | 原稿・設定は Git の Markdown が正本。読むだけなのでビルド時に取り込めば足りる |
