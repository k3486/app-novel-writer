# backend（FastAPI / Python 3.12 / uv）

## 置き場の決まり（必要になったら作る）
| 場所 | 内容 |
|---|---|
| `app/main.py` | `create_app()`。ルーター登録のみ |
| `app/config.py` | 設定。**環境変数のみ**から読む（`get_settings()` 経由で使う） |
| `app/db.py` | エンジンと `get_session()` |
| `app/api/<機能>.py` | ルーター。`app/api/__init__.py` で include。処理は薄く、ロジックは services へ |
| `app/services/<機能>.py` | ビジネスロジック |
| `app/models/<名前>.py` | DB テーブル（SQLModel, `table=True`） |
| `app/schemas/<機能>.py` | API の入出力型（ファイルが増えてきたら api から分離） |
| `app/workflows/<名前>.py` | LLM のワークフロー・エージェント。services から呼ぶ |
| `app/jobs/<名前>.py` | 画面なしで定期またはきっかけで動く処理（バッチ）の入口。`run()` を置く。下の「ジョブ」 |
| `scripts/` | 開発用の CLI（定期・きっかけで動く処理は `app/jobs/`） |
| `tests/` | `app/` と同じ構成で `test_*.py` |

依存方向: `api → services → models / db`。逆向きの import はしない。

## 規約
- PEP8 に従う（命名・書式とも ruff で検査。編集のたびに hook が整形と検査を行う）。
  ruff で判定できない点に迷ったら原文 https://peps.python.org/pep-0008/ を確認する
- 型ヒント必須（mypy strict が通ること）。ruff の設定は `pyproject.toml`
- エンドポイントは戻り値の型（Pydantic モデル）を明示する
- DB は `Depends(get_session)` で受け取る（直接 `engine` を触らない）
- パッケージ追加は `uv add <pkg>` ／ 開発用は `uv add --dev <pkg>`（pip は使わない）
- テーブルを初めて作るときに Alembic を導入する（それまでは入れない）

## LLM（ワークフロー・エージェント）
- 既定は LangChain（`create_agent`）。決まった手順と LLM の判断を組み合わせる独自の流れは LangGraph
- 入出力・状態の型は Pydantic で定義し、構造化出力で受け取る
- LLM を1回呼ぶだけなど、使わない方が簡単で良い場合は、理由を添えて別の方法を提案する
- 依存（`uv add langchain langgraph` など）は使い始めるときに追加する。最新の使い方は context7 で確認する
- API キーは `get_settings()` から渡す（LangChain に環境変数を直接読ませない）。
  提供元は `get_llm_provider()` で決める（空でないキーを使い、両方あれば Anthropic）
- キーの値はコード・`.env.example` に書かない（実際の値は `../.secrets/.env`）
- テストでは本物の LLM を呼ばず、LangChain のテスト用の偽モデルを使う

## ジョブ（ワークフロー型の処理）
- `app/jobs/<名前>.py` に `run()` を置き、`if __name__ == "__main__":` から呼ぶ。入口は薄く、処理は services へ
- 実行: ルートで `make job NAME=<名前>`（`uv run python -m app.jobs.<名前>`）
- 2 回動いても壊れないようにする（同じデータを二重に保存しない）。失敗時は終了コードを 0 以外にする。最後に処理件数を 1 行出す
- `run()` を直接呼ぶテストを最低 1 本書く
- 定期実行の方式（手動／GitHub Actions のスケジュール／Lambda／Databricks ジョブ）は要件定義（`docs/requirements.md`）で決める。
  GitHub Actions やクラウドでの定期実行は秘密情報をクラウドに置くことになるので、`.claude/rules/cloud-deploy.md` に従う
- ワークフロー型だけのアプリでも `frontend/` は消さない（稼働確認の 1 画面として残す）

## テスト
- `tests/conftest.py` の `client` / `session` フィクスチャを使う（テストごとにメモリ上の SQLite）
- API を追加したら最低1本のテストを書く
- 実行: ルートで `make test`（Makefile 経由が基本。個別に回すときだけ `cd backend && uv run pytest -q <対象>`）
- テーブル（`app/models/`）を足したら、`tests/conftest.py` でそのモデルを import する（import されないモデルは `create_all` で表にならない）
