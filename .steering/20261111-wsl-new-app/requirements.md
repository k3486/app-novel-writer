# WSL 前提への移行と new-app スクリプト

元の案: ideas/20261111-wsl-new-app.md

## 目的
- WSL 上で Dev Container が起動し、Claude で開発できるようにする
- 新しいアプリを `new-app <名前>` の 1 コマンドで、GitHub 連携済みの状態で作れるようにする

## やること / やらないこと
やること
- 共通 `devcontainer.json.jinja` の `initializeCommand` を Linux 用にする
- `scripts/new-app.sh` の新規作成（テンプレート専用）
- README.md・README.md.jinja を WSL 前提に書き換える
- `scripts/check_template.sh` に検査を足す
やらないこと
- `copier.yml` の `_tasks`・`--trust` の利用
- `.secrets` にトークンを入れる方式
- コミット・push・タグ付け（指示があるときだけ）
- 既存アプリの C ドライブからの移行（手順も README に書かない。上司の判断）

## 完了条件
- `./scripts/check_template.sh` が通る
- 素の `devcontainer.json` がアプリに配られず、アプリの `devcontainer.json` に powershell が無いことを検査している
- `new-app.sh` が構文検査を通り、名前検査・重複検査・失敗時の表示が動く
- 通し試験（GitHub リポジトリの作成・削除を伴う）は上司の確認後に実施。未実施なら未確認と報告する
