# 設計

## 方針
- 手順と禁止事項を書いたスキルのみ。ファイルの完成形（配備定義の方式）は実アプリで決める（第一候補は SAM／CloudFormation。推測を含む）
- ルールは `.claude/rules/cloud-deploy.md` と重複させず、スキルから参照する
- 配備は GitHub Actions からだけ行い、手元にクラウドの鍵を置かない

## 手順骨子（SKILL.md に書く）
1. **前提の確認**: `docs/requirements.md` の種類・配備先・月額上限・データの残し方を読む。無ければ `/requirements` を案内して止まる。CI が緑で、未コミットが無いことを確認。`/steering-start` で作業記録を作る
2. **Secret 方針（必須。了承まで先へ進まない）**: `.env.example` と `app/config.py` から必要な鍵の一覧を作る（値は読まない）。鍵ごとに、本番の置き場・新規発行・発行者を表にする。配備の認証は OIDC と配備専用の役割。ローカル鍵の流用と長期キーは禁止。混入検査（gitleaks）が通っていることを確認し、`design.md` に記録する
3. **構成案と月額の見積もり（了承を得る）**: Web 型の候補は、画面を S3＋CloudFront の定額 Free プラン、API を Lambda。ワークフロー型の候補は Lambda の定期起動。SQLite は Lambda では残らないので、置き換え先を選択肢で示す（DynamoDB など。アプリごとに決める）。禁止リソースを使わないことを明記
4. **MCP の案内**: aws-docs MCP を使うと確認が正確になると伝え、有効化の手順（`settings.json` の項目を移して再起動し、終わったら戻す。移したままコミットしない）を案内する。Claude は `settings.json` を書き換えない。有効化されなければ context7 と Web 検索で進める
5. **上司が行う準備**: AWS アカウントと多要素認証、予算アラートの作成（最初）、GitHub との OIDC 連携と配備専用の役割の初回作成。Claude はコピペ用の手順と定義を用意する
6. **ファイルの生成（アプリ側）**: `infra/`、`.github/workflows/deploy.yml`（最初は手動実行のみ。push での自動配備にしない）、`app.mk`（`make deploy`・`make destroy`）、上限の設定（同時実行数・タイムアウト・ログの保存期間）、タグ
7. **配備と確認**: 配備は GitHub Actions からだけ。URL の疎通と画面を確認（Playwright）
8. **破棄手順の確認**: `make destroy` を試すか、手順と破棄後に残るものを記録
9. **締め**: `docs/architecture.md` と `docs/spec.md` を更新し `/steering-close`。テンプレートへ戻すとよい点を報告

禁止事項: 了承なしのリソース作成、常時課金リソースの作成、長期キーの作成、ローカル鍵の流用、`settings.json` の書き換え、画面からの手作業での作成、破棄手順なしでの完了

## 変更するファイル
| ファイル | 分類 |
|---|---|
| `.claude/skills/deploy-aws/SKILL.md`（新規） | 共通 |
| `.claude/README.md`、`.claude/TEMPLATE_CHANGELOG.md` | 共通 |
| `scripts/check_template.sh` | テンプレート専用 |

## 決めたこと（理由つき。2026-11-14 に公式の情報で確認）
- 人が打ったときだけ動かす設定は frontmatter の `disable-model-invocation: true`（Claude Code 公式 https://code.claude.com/docs/en/skills ）
  - 効果: 人は `/deploy-aws` で呼べる。Claude は自分の判断では呼ばない。説明文も普段は読み込まれない（呼んだときに全文が読み込まれる）。サブエージェントへの事前読み込みもされない
  - 逆の `user-invocable: false` は「Claude だけが呼べる」設定で、今回は使わない
- OIDC（GitHub 公式 https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws 、AWS IAM 公式）
  - ID プロバイダーの URL `https://token.actions.githubusercontent.com`、対象者（audience）`sts.amazonaws.com`
  - 役割の信頼ポリシーで `token.actions.githubusercontent.com:aud` と `:sub`（例 `repo:<所有者>/<リポジトリ>:ref:refs/heads/main` か `:environment:<名前>`）を `StringEquals` で限定する
  - ワークフローは `permissions: id-token: write`（と `contents: read`）、`aws-actions/configure-aws-credentials` の `role-to-assume`・`aws-region`。公式の例は版をコミットの SHA で固定している
  - 拇印（thumbprint）: AWS は信頼済みの認証局で証明書を確かめ、できないときだけ拇印に戻る（IAM 公式の注記）。GitHub で拇印が要らないかは推測を含むので、スキルでは「着手時に確認」とした
- CloudFront の定額 Free プラン（公式の料金ページ https://aws.amazon.com/cloudfront/pricing/ 、2026-11-14 確認）
  - 配信（distribution）ごとに月 $0、100 万リクエスト・100GB 転送、超過料金なし。WAF 5 ルール、S3 の保存 5GB 分のクレジットつき。ログ出力・独自のキャッシュ規則などは含まない。ほかの割引と併用不可
  - 未確認（スキルで「着手時に確認」とした）: 上限を超えたときの挙動、配備定義（IaC）から選べるか、1 アカウントで使える数、API（Lambda）を後ろに置けるか
- 予算アラート（AWS Budgets 公式 https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html と料金ページ）
  - 月額のコスト予算に、実績と予測の通知（メール・SNS）を付けられる。通知だけなら無料（自動で止める「アクション」つきの予算は 2 つまで無料、以降 1 つ $0.10/日）
  - 情報の更新は 1 日最大 3 回で、請求への反映に遅れがあるため、通知より先に上限を超えうる
  - CloudFormation の `AWS::Budgets::Budget` で作れる（記憶による。スキルでは「書き方は着手時に確認」とした）
- 置き場の細部: アプリの設定は `backend/app/config.py`（テンプレートの `config.py.jinja` から生成）。`make deploy`・`make destroy` は手元に鍵を置かないため GitHub Actions の手動実行を起動する形にする（例 `gh workflow run`。推測を含む案で、実アプリで確かめる）
