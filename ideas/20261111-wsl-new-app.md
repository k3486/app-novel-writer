# WSL 前提への移行と new-app スクリプト

状態: 採用（→ .steering/20261111-wsl-new-app）

## 背景（解消したい不具合）
1. VS Code で Reopen in Container しても環境ができず、テンプレートを Claude で操作できなかった
   - 原因: `.devcontainer/` に `devcontainer.json.jinja` しかなかった。`pyproject.toml`・`package.json` も `.jinja` のため `make setup` が失敗する
2. Copier でアプリを作ると `.git` がなく、GitHub につながっていない。push すると上書きの警告が出る
   - 原因: `copier.yml` の `_exclude` で `.git` を除外している（これは正しい）。GitHub 側で README 付きのリポジトリを作ったため、履歴がぶつかった（推測）
3. C ドライブにフォルダを置いていたため、WSL で動かなかった
   - 原因: `devcontainer.json.jinja` の `initializeCommand` が PowerShell 前提

## 済んでいること
- WSL2（Ubuntu 24.04）・Docker Desktop の WSL 連携・uv・gh を導入済み。`gh auth login` 済み（k3486）
- リポジトリは WSL の `~/dev/Project/app-template` に移行済み（C ドライブ側の旧フォルダは今後使わない）
- テンプレート自身用の `.devcontainer/devcontainer.json` を追加済み（未コミット）。隣に `.jinja` があるためアプリには配られない

## 決まった方針
- 開発は WSL 上で行う。リポジトリは `~/dev/Project/` に置き、`.secrets` は `~/dev/Project/.secrets` を共用する
- Git・GitHub のログインは `gh auth login`。`.secrets` にトークンを入れる方式は採らない
- 新しいアプリは、テンプレート専用スクリプトで 1 コマンド（`new-app <名前>`）で作る
- `copier.yml` の `_tasks` と `--trust` は使わない（git の処理はスクリプト側にまとめる）

## 案
1. 共通の `devcontainer.json.jinja` の `initializeCommand` を Linux 用にする
2. `scripts/new-app.sh`（テンプレート専用）: 名前検査 → `gh repo create --private` → `copier copy` → `git init -b main`・コミット・push → `code`。失敗時は進捗と戻し方を表示
3. README（テンプレート用・アプリ用）を WSL 前提に書き換える（準備・new-app・テンプレート改善の届け方）。既存アプリの C ドライブからの移行手順は、上司の判断で不要
4. `check_template.sh` に、素の `devcontainer.json` が配られないことの検査を足す
5. 取得元を `APP_TEMPLATE_SRC` で切り替え可能にし、タグ push 前の変更で new-app を試せるようにする

## 未決事項
- 次の版のタグ（上げ幅）と push の時期
