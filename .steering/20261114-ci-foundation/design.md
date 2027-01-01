# 設計

## 方針
- アプリ用 CI は `.jinja` にする。素の `.yml` だとテンプレート自身のリポジトリでも動いて必ず失敗する（GitHub は `.yml`/`.yaml` だけ実行する）。`${{ }}` は `{% raw %}…{% endraw %}` で囲む
- CI の無料分数への配慮: `on` は pull_request と main への push だけ、`concurrency` で古い実行を打ち切り、ジョブは 1 つ、`timeout-minutes: 10`、uv と npm のキャッシュ、文書だけの変更（`**.md`・`docs/**`・`ideas/**`・`.steering/**`）では動かさない
- 秘密の混入検査は CI の先頭で実行（履歴を見るため `fetch-depth: 0`）。GitHub 標準の secret scanning は私有リポジトリでは有料のため gitleaks（無料）を使う。入れ方・利用条件は着手時に確認
- GitHub 公式の Action（`actions/*`）はメジャー版、第三者のものはコミット ID で固定
- 変更履歴は `.claude/` の下（ルートの `CHANGELOG.md` はアプリ自身のものと名前が衝突する）。書式は「追加／変更」「消したファイル（アプリからも消える）」「更新後に手でやること」
- 配備スキルが後で作るファイル（`infra/`、`deploy.yml`、`app.mk`）はテンプレートに存在しない場所なので、更新で消えないはず（推測）。今回の検査で実証する

## 変更するファイル
| ファイル | 分類 | 備考 |
|---|---|---|
| `.github/workflows/ci.yml.jinja`（新規） | 共通 | .jinja 必須 |
| `.github/workflows/template-check.yml`（新規） | テンプレート専用 | `copier.yml` の `_exclude` に `/.github/workflows/template-check.yml` を追加 |
| `.claude/TEMPLATE_CHANGELOG.md`（新規） | 共通 | |
| `Makefile` | 共通 | `-include app.mk` を 1 行追加 |
| `scripts/check_template.sh` | テンプレート専用 | 検査を追加 |
| `scripts/new-app.sh` | テンプレート専用 | 事前確認と Dependabot alerts |
| `.claude/README.md`、`README.md`、`copier.yml` | 共通／テンプレート自身用 | 説明の追記、`_exclude` |

## 決めたこと（理由つき）
- PR と main だけで動かす: 同じコミットで二重に動かさず、無料分数（私有で月 2,000 分と第三者情報。公式値は着手時に確認）を節約する
- Dependabot は alerts（脆弱性の通知）だけ有効化し、自動更新 PR は作らない: PR が増えて分数を消費するため
- 検査は直前の版からの更新だけを保証する（過去の全版は先送り）

## 未決（着手時に確認）
- gh の `workflow` 権限、gitleaks の入れ方と利用条件、Dependabot の `uv.lock` 対応、app-template が公開か私有か
- actionlint を検査に入れるか（入れ方次第）
