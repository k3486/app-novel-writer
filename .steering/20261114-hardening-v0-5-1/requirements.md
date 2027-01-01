# 衝突予防・更新検査・手元の秘密検査（v0.5.1）

元の案: [ideas/20261114-deploy-roadmap.md](../../ideas/20261114-deploy-roadmap.md)

## 目的
v0.5.0 の更新で `Makefile` が衝突した再発を防ぎ、更新の安全性と秘密情報の守りを一段上げる。

## やること
1. **app.mk の手引き**: アプリ固有の make コマンドは `Makefile` を直接編集せず `app.mk` に書く、と `CLAUDE.md.jinja` と `.claude/README.md` に数行で明記する。既に `Makefile` に足してしまった場合の直し方（`app.mk` へ移す）も 1〜2 行
2. **過去の版からの更新検査**: `check_template.sh` で、直前の版だけでなく、過去の版（例: v0.3.0 以降の各タグ、または最古の版と 1 つ前の版）からの更新も確かめる。実行時間が伸びすぎない範囲にする（目安: 追加の版は最大 2 つ。決めた理由を design.md に書く）
3. **手元のコミット前の秘密検査**: アプリの Dev Container に gitleaks を入れ、コミット前（pre-commit フック）に、ステージした内容の秘密の混入を検査する。`make setup` でフックを有効にする（git の `core.hooksPath` 等）。無効化の方法と、誤検知時の扱い（`.gitleaksignore`）を README に 1〜2 行
4. `.claude/TEMPLATE_CHANGELOG.md` に v0.5.1 を書く（「更新後に手でやること」に Dev Container の作り直しを書く）

## やらないこと
- LLM キーの `.env.example` 反映（保留）、`app_GenAI_Article` の移行（保留）、配備スキル（別作業 v0.6.0）
- コミット・push・タグ付け（上司の指示があるときだけ）

## 完了条件
- `./scripts/check_template.sh` が成功する（追加した過去の版からの更新検査を含む）
- 生成アプリで、ダミーの秘密（例: AWS のキー形式の偽の文字列）をステージしてコミットすると、フックが止めること。秘密のないコミットは通ること（検査スクリプトに入れられなければ手順を design.md に残して実地確認とする）
- 変更履歴 v0.5.1 があり、消したファイルの記載漏れがない
