# 設計
## 方針
- 生成し直しは「作業用フォルダに生成 → 差分を一覧 → 上司了承 → テンプレート専用ファイルを `git rm` → 生成結果をコピー」の順で行う。
  既存の git 履歴はそのまま残す（`copier copy` を直接このフォルダへ実行すると、テンプレート専用ファイルが残ってしまうため）
- 要件は `/requirements` スキルの書式に沿い、grill-me の決定（`ideas/20270101-novel-writer.md`）をそのまま写す。新しい推測は足さない

## 変更するファイル
- 削除: `copier.yml`、`scripts/`、`.github/workflows/template-check.yml`、`*.jinja`（14件）、テンプレートの作業記録 `.steering/2026*`・`ideas/2026*`
- 追加・置換: `.copier-answers.yml`、`.github/workflows/ci.yml`、`backend/app/config.py`・`pyproject.toml`・`uv.lock`、`frontend/index.html`・`package.json`・`package-lock.json`・`src/App.tsx`、`docs/spec.md`、
  `CLAUDE.md`・`README.md`・`.steering/history.md`・`.devcontainer/devcontainer.json`（アプリ用の内容）
- 新規: `docs/requirements.md`、`ideas/20270101-novel-writer.md`
- 追記: `CLAUDE.md`（アプリ概要と WRITER.md への案内）

## 決めたこと（理由つき）
| 決定 | 理由 |
|---|---|
| テンプレート v0.6.3（最新タグ） | 最新の改善を取り込むため |
| app_name=app-novel-writer | GitHub のリポジトリ名と同じにする new-app の慣例に合わせる（上司決定） |
| テンプレートの作業記録は削除 | テンプレート自身の記録で、app-template 側に残っている。アプリには配られない分類 |
