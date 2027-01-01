# 要件定義から配備までのテンプレート改善ロードマップ
状態: 採用（→ .steering/20261114-ci-foundation）。v0.4.0 から着手。v0.5.0 以降は各版の開始時に steering を作る

## 背景
- 目的は、Web アプリまたはワークフロー（画面なしで定期またはきっかけで動き、データを集め・加工し・保存するバッチ／パイプライン）を、要件定義から効率よく開発するひな形にすること
- 配備先は未定。基本は AWS または Databricks で CI/CD を作る。微課金またはフリー枠が前提
- 調査（2026-11-14、FABLE モデルのエージェント。Web 確認と推測を区別して報告）で分かったこと
  - `.github/` が無く、自動検査がない。配備の手順・破棄手順・コストガード・Secret の移行方針もない
  - `backend/app/db.py` は SQLite ファイル前提で、Lambda には そのまま載らない
  - `docs/architecture.md` の「S3 は無料枠で公開しやすい」は古い。新規 AWS アカウントの S3 は恒久無料ではない
  - App Runner は 2026-04-30 から新規受付停止。Databricks Free Edition は Apps が 3 つまで・24 時間で自動停止・外向き通信が限定・商用不可

## 案
### 決めたこと（上司）
1. 配備（AWS／Databricks）は Copier の質問で分岐せず、「移行時にだけ人が呼ぶスキル」と「普段は止めておく MCP」で対応する。配備用ファイルは先に配らず、スキル実行時にアプリ側へ生成する
2. Secret はローカルでは現状どおり `../.secrets/.env`。ローカルから配備へ移行するときは、Claude が必ず適切な方針（本番用の置き場、配備専用の最小権限、OIDC、ローカル鍵の流用禁止、混入検査）へ修正するよう提案する。移行スキルの最初の必須手順にし、スキルを経由しない場合のため `working-rules.md` に1行を置く
3. ワークフロー型は上記の定義で確定
4. 実装の処理は Opus モデルのエージェントに任せる

### 版の分け方
| 版 | 内容 |
|---|---|
| v0.4.0 | アプリ用 CI（`ci.yml.jinja`）、テンプレート用 CI、秘密の混入検査（gitleaks）、変更履歴（`.claude/TEMPLATE_CHANGELOG.md`）、`Makefile` に `-include app.mk`、`check_template.sh` の検査強化、`new-app.sh` の事前確認と Dependabot alerts 有効化 |
| v0.5.0 | `/requirements` スキルと `docs/requirements.md`、`.claude/rules/cloud-deploy.md`（費用・Secret）、`working-rules.md` に1行、ワークフロー型の最小対応（`app/jobs/`、`make job`）、`docs/architecture.md` の記述修正 |
| v0.6.0 | `/deploy-aws` 試行版（手順とガードが中心。人が打ったときだけ動く設定）。配備用ファイルは配らない |
| アプリ側 | 実アプリ（ai-news-dashboard）で `/deploy-aws` を使い、Secret 方針 → 予算アラート → 配備 → 破棄まで 1 周 |
| v0.7.0 | `/deploy-aws` 確定版（動いた例を参考資料として同梱） |
| v0.8.0 | `/deploy-databricks`（未確認事項の解消後、需要が出たとき） |

### 設計の要点
- アプリ用 CI は `.github/workflows/ci.yml.jinja`。素の `.yml` だとテンプレート自身でも動いて失敗する。`${{ }}` は `{% raw %}` で囲む
- 配備スキルが作るファイル（`infra/`、`deploy.yml`、`app.mk`）はテンプレートに無い場所に生成し、更新で消えないようにする（v0.4.0 の検査で実証）
- ワークフロー型の置き場は `app/jobs/`（`app/workflows/` は「LLM の流れ」の意味で衝突するため）
- 全体要件は `docs/requirements.md` を新設し、`spec.md` は「現在の仕様だけ」を保つ
- 配備は GitHub Actions からだけ行い、手元にクラウドの鍵を置かない。常時課金リソース（NAT・ALB・RDS・常時起動サーバーなど）は月額見積もりと了承なしに作らない
- CI の無料分数への配慮: PR と main だけ、古い実行の打ち切り、1 ジョブ、キャッシュ、10 分で打ち切り、文書だけの変更では動かさない

### やらない・先送り
- やらない: 質問による配備先の分岐、配備ファイルの事前配布、`settings.json` の自動書き換え、`dependabot.yml` による自動更新 PR、常時課金の構成、App Runner、テンプレートの 2 分割、`_tasks`（不採用決定済み）
- 先送り: 手元のコミット前の混入検査、画面なしアプリの出し分け、定期実行の専用スキル、過去の全版からの更新検査、`/deploy-databricks`

## 未決事項（着手時に確認する）
- GitHub Actions 私有リポジトリの無料分数の公式値（第三者情報では月 2,000 分）
- gh の `workflow` 権限、gitleaks の入れ方と利用条件、Dependabot の `uv.lock` 対応
- `disable-model-invocation`（人が打ったときだけ動くスキルの設定名）の公式確認
- Databricks Free Edition で CI から使える認証方式、Bundles の対応
- app-template が公開か私有か。既存アプリの数
- 配備定義の方式（SAM／Terraform／CDK）は実アプリで決める。第一候補は SAM（推測を含む）
- 本番の DB（DynamoDB／有料 PostgreSQL／DB なし）はアプリごとに要件定義で決める

## 進捗と次にやること（2026-11-14 時点）
- 完了: v0.4.0（CI・混入検査・変更履歴）、v0.5.0（要件定義スキル・クラウド配備ルール・ワークフロー型の最小対応）
- 進行: v0.5.1（app.mk の手引き、過去の版からの更新検査、手元の秘密検査）→ v0.6.0（`/deploy-aws` 試行版）。ここまでで一区切り
- 次にやること（上司の指示で、記録だけ残す）
  1. 実アプリ（候補: app_personal_asset。本番は DynamoDB の予定）で `/deploy-aws` を使い、Secret 方針 → 予算アラート → 配備 → 破棄を 1 周する
  2. v0.7.0: 実アプリで動いた例を `/deploy-aws` の参考資料として同梱し、手順を実績に合わせて直す。配備定義の方式（SAM／Terraform／CDK）はここで決める
  3. v0.8.0: `/deploy-databricks`（Free Edition の CI 認証方式の確認後、需要が出たとき）
  4. `/requirements` を実アプリで 1 回通した結果の反映（直す点があれば v0.5.x）
- 保留（上司の指示）: `app_GenAI_Article` の Copier 管理への移行、LLM キーの `.env.example` 反映（次のアプリ開発で検証してから）
