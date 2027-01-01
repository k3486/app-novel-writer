# app-novel-writer

FastAPI（backend/）＋ React（frontend/）＋ SQLite の個人用 Web アプリ。
Claude Code が定期的に書く日本語の二次創作小説（`novels/`）を、読むだけの静的サイトで読む（要件は `docs/requirements.md`）。
**小説の執筆（`/novel-*` スキル・定期実行）のときは、このファイルと開発用ルールではなく `novels/WRITER.md` に従う。**
働き方のルール（コミュニケーション・基本原則・ワークフロー等）は `.claude/rules/working-rules.md`（常に読み込まれる）。

## 最初に読む
1. `/steering-resume` で `.steering/history.md` と最新の `tasklist.md` を読み、続きから再開する
2. 要件・前提（配備先・月額上限など）は `docs/requirements.md`（無ければ `/requirements` で作る）、現在の仕様は `docs/spec.md`、構成は `docs/architecture.md`
3. 詳細規約は `backend/CLAUDE.md`、`frontend/CLAUDE.md`
4. 記録（作業記録・案）を作る前に `.steering/README.md`・`ideas/README.md` の見本を読む

## 技術スタック・コマンド
backend: Python 3.12, FastAPI, SQLModel(SQLite), pydantic-settings, uv, ruff, mypy, pytest。
frontend: Vite, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, oxlint, Prettier, Vitest。
開発環境: Dev Container（Node 26 / Claude Code）、Playwright 用 Chrome。

コマンドは必ず Makefile 経由: `make setup`（依存関係）・`make dev`（API:8000 と画面:5173）・
`make lint`（lint・整形・型）・`make test`（pytest ＋ Vitest）・`make format`（自動整形）。
完了条件は `make lint && make test` が通ること（画面の変更は `make dev` 中に Playwright MCP でも確認）。
小説の機械校正（textlint）: `make setup-novel`（初回）・`make lint-novel N=<slug>`（`make lint` には含めない）。
アプリ固有の make コマンドは `Makefile` を直接編集せず `app.mk` に書く（`Makefile` はテンプレートの更新で書き換わり、衝突する。`app.mk` は `Makefile` が読み込む）。
既に `Makefile` に足していたら、その部分を `app.mk` へ移し、`Makefile` はテンプレートのままに戻す。

## ディレクトリ構造
```
backend/        FastAPI。層は api → services → models/db（逆向きの import 禁止）
frontend/       React。API は /api/*（Vite が :8000 へ転送）
data/           SQLite の置き場（git 管理外）
docs/ ideas/ .steering/   現在の仕様 / 実装案 / 作業記録
.claude/ .devcontainer/   Claude Code の設定・hook・スキル / 開発コンテナ
```
各フォルダの中の決まりは `backend/CLAUDE.md`・`frontend/CLAUDE.md`。

## テンプレートの更新
このアプリはテンプレートから Copier で作られている。テンプレートの改善は `copier update`（変更を全部コミットしてから）で取り込む。
更新後は `make lock`（lockfile を依存の一覧に合わせる）→ `make setup` → `/verify` → lockfile もコミット。衝突の印（行頭に `<` が7個並ぶ行）が残っていないか確認する。
詳しい手順は `.claude/README.md` の「テンプレートの更新」。

## このプロジェクト固有の注意
- API キーは `../.secrets/.env`（コンテナに環境変数として渡される）。必要なキーは `.env.example`
- ファイル編集後は hook で ruff format / prettier が自動で走る
- コミット前に gitleaks がステージした内容の秘密を検査する（`.githooks/pre-commit`）。止まったら `--no-verify` で飛ばさず、内容を上司に報告する
