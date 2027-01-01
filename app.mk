# アプリ固有の make コマンド（Makefile は直接編集しない。Makefile が -include する）
.PHONY: setup-novel lint-novel

setup-novel: ## 小説の機械校正（textlint）の依存関係を入れる
	npm --prefix textlint ci

lint-novel: ## 小説の本文を textlint で校正する。使い方: make lint-novel N=<slug>（対象の話だけなら F="novels/<slug>/drafts/001.md"）
	@test -n "$(N)" || { echo "使い方: make lint-novel N=<slug> [F=<ファイル>]"; exit 2; }
	node textlint/run.mjs $(N) $(F)
