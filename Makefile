# よく使うコマンドはすべてここから実行する（Claude Code もこれを使う）
.PHONY: help setup lock dev dev-api dev-web test lint format job

UV := uv
NPM := npm --prefix frontend

help: ## コマンド一覧
	@grep -hE '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | sed -E 's/:.*## /\t/'

setup: ## 依存関係のインストール（lockfile とずれていたら止まる）とコミット前の秘密検査（.githooks）の有効化
	cd backend && $(UV) sync --locked
	$(NPM) ci
	@if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then git config core.hooksPath .githooks; \
	else echo "git のリポジトリではないため、コミット前の秘密検査は有効にしていない"; fi

lock: ## 依存の一覧（pyproject.toml・package.json）に lockfile を合わせる。テンプレート更新後に実行してコミット
	cd backend && $(UV) lock
	$(NPM) install --package-lock-only

dev: ## バックエンド(8000)とフロントエンド(5173)を同時に起動。Ctrl-C で両方止まる
	$(MAKE) -j2 dev-api dev-web

dev-api:
	cd backend && $(UV) run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

dev-web:
	$(NPM) run dev

test: ## テスト
	cd backend && $(UV) run pytest -q
	$(NPM) test

lint: ## lint ＋ 型チェック ＋ 整形チェック
	cd backend && $(UV) run ruff check . && $(UV) run ruff format --check . && $(UV) run mypy app tests
	$(NPM) run lint
	$(NPM) run typecheck

format: ## 自動整形
	cd backend && $(UV) run ruff check --fix . && $(UV) run ruff format .
	$(NPM) run format

job: ## 画面なしの処理（ジョブ）を 1 回実行。make job NAME=<名前>（backend/app/jobs/<名前>.py）
	@test -n "$(NAME)" || { echo "NAME を指定してください（例 make job NAME=collect）"; exit 1; }
	@test -f "backend/app/jobs/$(NAME).py" || { echo "ジョブが無い: backend/app/jobs/$(NAME).py"; exit 1; }
	cd backend && $(UV) run python -m "app.jobs.$(NAME)"

# アプリ固有のコマンドの受け口。アプリで app.mk を作って書く（テンプレートには無いので更新で消えない）。無ければ何もしない
-include app.mk
