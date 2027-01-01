# app-foundation（M1 土台）
## 目的
テンプレートの複製のままだったリポジトリを、Copier で正式にアプリとして生成し直し、アプリ全体の要件を `docs/requirements.md` に固める。
元の案: `ideas/20270101-novel-writer.md`

## やること / やらないこと
- やること
  - v0.6.3 から app_name=app-novel-writer で生成し直し、テンプレート管理用のファイルを除く（上司了承済み 2027-01-01）
  - `/requirements` で `docs/requirements.md` を作る（案の「決めたこと」を反映）
  - `CLAUDE.md` に「執筆（/novel-*）時は `novels/WRITER.md` に従う」1行と、このアプリの概要を反映
- やらないこと
  - 画面・執筆の仕組みの実装（M2・M3）
  - `novels/WRITER.md` の中身（M3。M1 では案内の1行だけ）

## 完了条件
- `make setup && make lint && make test` が通る
- テンプレート名（app-template・`{{ app_name }}`）の取り残しが無い
- `.copier-answers.yml` があり、`copier update` できる状態
- `docs/requirements.md` が上司の決定と一致している
