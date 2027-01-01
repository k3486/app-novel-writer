# タスク
- [x] grill-me で全体設計を合意し `ideas/20270101-novel-writer.md` に記録
- [x] 作業用フォルダで v0.6.3 から試し生成し、消える・変わるファイルを上司に提示して了承を得る
- [x] ブランチ `chore/regenerate-app` で差し替え（テンプレート専用ファイルの削除＋生成結果のコピー）
- [x] `make setup && make lint && make test` が通る・名前の取り残しが無いことを確認
- [x] `/requirements` で `docs/requirements.md` を作る
- [x] `CLAUDE.md` にアプリ概要と `novels/WRITER.md` への案内を追記
- [x] `/verify` と `/steering-close`

## 次にやること
- コミット・PR（上司の指示があれば。ブランチ `chore/regenerate-app`）→ merge
- merge 後: M2（ダミー原稿で閲覧画面）の steering を開始

## 中断メモ（どこまで進んだか・気になっている点）
- M1 は完了。変更はステージ済み・未コミット（上司がコミット・PR を了承済み）
- コミットが pre-commit で止まった（gitleaks 未導入）。上司が Dev Container を Rebuild 中。再開後: `gitleaks version` を確認 → 同じメッセージでコミット → push → PR 作成 → merge は上司に確認
- ブランチ `chore/regenerate-app` は push 済みだが中身は Initial commit のまま
- `CLAUDE.md` が案内する `novels/WRITER.md` は M3 で作る（今は存在しない）
- Dev Container の設定がアプリ用に変わった（作り直し時に `make setup` まで自動）。作り直しは急がない
- `ANTHROPIC_API_KEY` がコンテナに渡る設定のため、M3・M4 で `claude -p` を使うときは従量課金に切り替わらないよう確認する
