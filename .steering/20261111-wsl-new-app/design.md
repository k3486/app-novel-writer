# 設計

## 方針
- 分類: `devcontainer.json.jinja`・両 README は既存の分類のまま。`scripts/new-app.sh` は `/scripts` が `_exclude` 済みなので `copier.yml` の変更は不要
- アプリの `README.md` は `_skip_if_exists`（作成時のみ）。既存アプリには届かないため、テンプレートの運用手順はテンプレート側 `README.md` に書く
- git・GitHub の処理は `new-app.sh` にまとめる（`_tasks` は使わない）

## 変更するファイル
| ファイル | 内容 |
|---|---|
| `.devcontainer/devcontainer.json.jinja` | initializeCommand を Linux 用に、コメント修正 |
| `scripts/new-app.sh`（新規） | new-app 本体 |
| `README.md` | WSL 前提の準備・new-app・alias・テンプレート改善の届け方（検査→コミット→タグ→取り込み）を具体化 |
| `README.md.jinja` | フォルダの置き方などを WSL 前提に |
| `scripts/check_template.sh` | 素の devcontainer.json 非配布・powershell 不在の検査 |
| `ideas/`・`.steering/` | 記録 |

## 決めたこと（理由つき）
- new-app の取得元は環境変数 `APP_TEMPLATE_SRC`（既定 `gh:k3486/app-template`）で切替可: タグ push 前の変更を試すため（上司了承済み）
- 失敗時は段階ごとに「進んだ所・戻し方」を表示: 外部（GitHub）に空リポジトリが残る場合があるため
- 未決: 次の版のタグ（上司が決める）
