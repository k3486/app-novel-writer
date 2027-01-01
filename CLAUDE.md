# app-template（テンプレート自身）

このリポジトリは Copier のテンプレート。アプリは `uvx copier copy` で作り、テンプレートの改善は各アプリで `copier update` して取り込む。
アプリに配られるのは `*.jinja` と素のファイル（下の分類による）。このファイルと `README.md` は、`CLAUDE.md.jinja` と `README.md.jinja`
が隣にあるためアプリには配られない（Copier は同名の `.jinja` があると素のファイルを無視する）。
働き方のルールは `.claude/rules/working-rules.md`（アプリにも届く）。

## 最初に読む
1. `/steering-resume` で `.steering/history.md` と最新の `tasklist.md` を読み、続きから再開する
2. 作り方・更新の手順は `README.md`、アプリに配られる `CLAUDE.md` の中身は `CLAUDE.md.jinja`
3. 記録（作業記録・案）を作る前に `.steering/README.md`・`ideas/README.md` の見本を読む

## ファイルを足す・変えるとき（必ず守る）
1. **3種類のどれか決める**（一覧は `copier.yml` のコメント）
   - 共通: アプリが更新で追従する（`.claude/`、`Makefile`、lint 設定、`.devcontainer/` など）
   - アプリ固有: 作成時だけ配る。更新では触らない（`copier.yml` の `_skip_if_exists`。`docs/`、`backend/app`、`frontend/src` など）
   - テンプレート専用: 配らない（`copier.yml` の `_exclude`。`scripts/`、`.steering/` と `ideas/` の記録）
2. **アプリ名を含むなら `.jinja` にして `{{ app_name }}` を使う**。素のファイルを並べると無視される
3. **ファイルを消すと、更新でアプリからも消える**（アプリで手を加えていても警告なし）。消すのは慎重に、タグ付けのときに明記する
4. **改善をアプリに届けるには版のタグ（`vX.Y.Z`）を付ける**。コミットだけでは届かない。タグの push は指示があるときだけ

## 確認
- `.jinja` があるため、このリポジトリのままでは `make lint` `make test` は動かない
- 完了条件は `./scripts/check_template.sh` が通ること。試しにアプリを生成し、名前の取り残し検索と `make setup && make lint && make test` を行う
- アプリに配られる `/verify`・`/steering-close` が求める `make lint && make test` は、このリポジトリでは `./scripts/check_template.sh` に読み替える
- 更新の確認は、生成したアプリでテンプレートの新しい版に `copier update` を実行して行う（README の手順）

## コマンド・環境
- コミットと、`git push`・タグの push などリモート操作は、ユーザーの指示があるときだけ行う
- Copier は `uvx copier ...` で実行する（インストール不要）
