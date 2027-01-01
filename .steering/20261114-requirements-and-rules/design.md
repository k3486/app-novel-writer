# 設計

## 方針
- 追加は最小限。`.claude/` の共通ファイルは `.jinja` 不要。`docs/` は `_skip_if_exists` で既存アプリには届かない
- `copier.yml` の変更は原則なし（`/docs/**` は既に `_skip_if_exists`）
- 用語: ワークフロー型 = 画面を持たず、定期またはきっかけで動き、データを集め・加工し・保存するバッチ／パイプライン。置き場は `app/jobs/`（`backend/CLAUDE.md` の `app/workflows/` は「LLM の流れ」の意味で衝突するため使わない）

## 変更するファイル
| ファイル | 分類 | 備考 |
|---|---|---|
| `.claude/skills/requirements/SKILL.md`（新規） | 共通 | 既存スキル（steering-start 等）の書式に合わせる |
| `.claude/rules/cloud-deploy.md`（新規） | 共通 | `paths:` つき。本文は下記 |
| `.claude/rules/working-rules.md` | 共通 | 1 行追加（下記） |
| `.claude/rules/documents.md` | 共通 | `docs/requirements.md` の役割を追記 |
| `.claude/skills/docs-sync/SKILL.md`・`steering-start/SKILL.md` | 共通 | `docs/requirements.md` を参照する 1 行ずつ |
| `CLAUDE.md.jinja` | 共通 | 「最初に読む」に `docs/requirements.md` を 1 行（アプリで追記済みだと衝突しうるので 1 行にとどめる） |
| `backend/CLAUDE.md` | 共通 | `app/jobs/` の決まり |
| `Makefile` | 共通 | `make job NAME=<名前>`（`uv run python -m app.jobs.<名前>`。`## ` の説明つきで help に出す） |
| `docs/architecture.md` | アプリ固有 | 事実に直す。既存アプリ向けの直し方は変更履歴の「更新後に手でやること」に書く |
| `.claude/README.md`、`.claude/TEMPLATE_CHANGELOG.md`、`scripts/check_template.sh` | 共通／テンプレート専用 | |

## /requirements スキルの質問項目
会話から分かることは聞き直さず、不足だけを選択肢と推奨つきで聞く。

1. 目的と使う人（誰が・何のために・うまくいった状態は）
2. 種類: Web 型／ワークフロー型／両方
3. やること 3〜5 個と、やらないこと
4. a（Web 型）画面と主な操作／b（ワークフロー型）きっかけ・頻度・入力元・加工・出力先・1 回の所要時間／c（ワークフロー型）失敗時の扱い（通知先・再実行・2 回動いても壊れないこと）
5. データの残し方（何を・量・消えて困るか・個人情報の有無・保存期間）
6. 外部サービスと API キー（利用料の上限も）
7. 公開範囲とログインの要否（自分だけ／限られた人／公開）
8. 配備先と時期（ローカルのみ／AWS／Databricks／未定）
9. 月額上限（円。クラウドと外部 API の合計。0 円か上限額）
10. 止まってよい時間、応答の速さへの期待
11. 最初のリリースの範囲と完了条件

落とし込み先
- `docs/requirements.md`（新規・アプリ側で作る）: 目的・種類・範囲・前提（配備先・月額上限・データの残し方・公開範囲）・最初のリリース範囲
- `docs/spec.md`: 従来どおり実装済みの現在の仕様だけ（予定は書かない）
- `docs/architecture.md`: 決めた理由の表に、種類・配備先・DB の決定を 1 行ずつ
- `ideas/`: 今回はやらないと決めた機能（上司が採否を言ったものだけ、1 案 1 ファイル「検討中」）
- `.steering/`: 最初のリリース範囲を 1〜3 個の作業に分けて提示し、了承後に最初の 1 つを `/steering-start` で開始
- 配備先・月額上限が「未定」でも進める。未定と明記し、`/deploy-*` の最初の手順で確定させる。既存アプリにも届くので後追いで実行できる

## cloud-deploy.md の本文案（これを基に整える）
```
---
paths: ["infra/**", ".github/workflows/deploy*.yml", "app.mk", "databricks.yml", "resources/**"]
---
# クラウド配備のルール（費用と秘密情報）
クラウドに載せる作業は /deploy-aws・/deploy-databricks から始める。使わない場合も、このルールを先に適用する。

## 始める前（この順で。上司の了承を得てから次へ）
1. docs/requirements.md の配備先・月額上限・データの残し方を確認する。未定なら決めてもらう
2. Secret 方針（下記）を提案し、了承を得る
3. 予算アラートを最初に作る（月額上限の 50・80・100% で通知）。アラートは通知だけで、自動では止まらない

## 費用
- 使ってよいのは「使った分だけ課金され、使わなければほぼ 0 円」のものだけ
- 常時課金のものは、月額の見積もりを示して上司の了承を得るまで作らない
  （例: NAT Gateway、ロードバランサー、RDS・Aurora、常時起動の EC2・ECS・Fargate、固定 IP、インターフェース型 VPC エンドポイント、Secrets Manager、独自の KMS 鍵、Route 53 のホストゾーン）
- リソースを足すたびに、月額の見積もりと無料枠の範囲を報告する
- 暴走を防ぐ上限を必ず入れる（同時実行数、タイムアウト、ログの保存期間）
- 公開の入口には、連打されても費用が増えない対策を入れる
- すべて配備定義（IaC。構成をファイルで書く方式）で作り、アプリ名のタグを付ける。画面からの手作業で作らない
- 破棄手順（make destroy）を配備と同時に作り、破棄しても残るものを docs/architecture.md に書く
- 配備した月と翌月は、請求画面の確認を上司に依頼する

## 秘密情報
- ローカルの鍵（../.secrets/.env）を本番に流用しない。本番用は別に発行する
- 本番の置き場は、配備先の秘密情報の保管機能か GitHub Actions の secrets。コード・配備定義・ログに値を書かない
- 配備の認証は OIDC（鍵を保存せず、GitHub から一時的に認証する方式）と、配備専用・最小権限の役割。対象のリポジトリとブランチに限定する
- 長期のアクセスキーを作らない。../.secrets/.env にクラウドの鍵を置かない
- CI の混入検査が通っていることを確認してから配備する
```
- 禁止例の料金（Secrets Manager・KMS 鍵などが個別に月額かかる、など）は記憶に基づく。公式の料金ページで確認し、違えば直す。`paths:` の書式は Claude Code の公式文書（rules）で確認する
- `working-rules.md` に足す 1 行: 「クラウドへの配備・クラウドのリソース作成は `/deploy-aws`・`/deploy-databricks` から始める。使わない場合も、Secret 方針と費用の確認（`.claude/rules/cloud-deploy.md`）を最初に提案し、了承を得てから進める」

## ワークフロー型の最小対応（backend/CLAUDE.md に書く内容）
- `app/jobs/<名前>.py` に `run()` を置く。入口は薄く、処理は services へ
- 2 回動いても壊れない。失敗時は終了コードを 0 以外にする。処理件数を最後に 1 行出す
- `run()` を直接呼ぶテストを最低 1 本
- 定期実行の選択肢（手動／GitHub Actions のスケジュール／Lambda／Databricks ジョブ）は要件定義で選ぶ。定義ファイルは配らない。GitHub Actions の定期実行は秘密情報をクラウドに置く行為なので cloud-deploy.md の対象
- `frontend/` は消さない（稼働確認の 1 画面として残す）

## 決めたこと（理由つき）
- `docs/requirements.md` を新設し、`spec.md` は「現在の仕様だけ」を保つ: 予定と現状が混ざるのを避ける
- 空の雛形は配らない: 「ディレクトリ・ファイルは必要になった時点で作る」の方針
- 質問項目は 11 個で始め、実際に 1 回通してから直す

## 未決（着手時に確認）
- `paths:` つきルールの正しい書式、`working-rules.md` に足す 1 行の置き場（「5. 道具の使い分け・Git・秘密情報」の近く）
- 禁止リソースの例の料金の事実確認
