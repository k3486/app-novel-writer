---
name: deploy-aws
description: （試行版）ローカルで動くアプリを AWS へ配備する。Secret 方針 → 構成と月額の了承 → 予算アラートと OIDC の準備 → 配備定義の生成 → GitHub Actions から配備 → 破棄手順の確認まで進める。人が /deploy-aws と打ったときだけ使う。
disable-model-invocation: true
---

# deploy-aws（試行版）

ローカルで動くアプリを AWS に載せる。費用と秘密情報のルールは `.claude/rules/cloud-deploy.md`（以下「ルール」）にあり、このスキルはその順に進めるための手順。
ルールは配備関連のファイルを触るまで自動では読み込まれないため、**最初に必ず読む**。ルールの中身はここに書き直さない。

試行版: 配備定義の方式とファイルの完成形は未確定（第一候補は SAM／CloudFormation。推測を含む）。実アプリで 1 周した結果で確定版にする。
料金・無料枠・手順は変わるため、記憶で書かず公式の情報で確かめ、確かめた日付と出典を `design.md` に残す。確かめられない点は「推測」と明記する。

## 手順
各手順の終わりに要点を見せ、上司の了承を得てから次へ進む。

1. **前提の確認**
   - `docs/requirements.md` の種類・配備先・月額上限・データの残し方・公開範囲を読む。無い、配備先が AWS でない、月額上限が未定なら `/requirements` を案内して止まる
   - CI が緑（`gh run list --limit 3`）で、未コミットが無い（`git status`）ことを確かめる
   - `/steering-start` で作業記録を作る。以降の決定は `design.md` に残す
2. **Secret 方針（必須。了承まで先へ進まない）**
   - `.env.example` と `backend/app/config.py` から、鍵・設定の名前の一覧を作る。値は読まない（`.env`・`../.secrets/.env` を開かない）
   - 鍵ごとに表にする: 名前／用途／本番の置き場／新規発行するか／発行する人。置き場と発行の決まりはルールの「秘密情報」。置き場の候補ごとの料金は公式で確かめて添える
   - 配備の認証は OIDC（鍵を保存せず GitHub から一時的に認証する方式）と配備専用の役割（手順 5）。ローカルの鍵の流用と長期のアクセスキーは使わない
   - 混入検査が効いていることを確かめる: CI の gitleaks が緑、`git config core.hooksPath` が `.githooks`
   - 表と了承を `design.md` に記録する
3. **構成案と月額の見積もり（了承を得る）**
   - Web 型の候補: 画面は S3＋CloudFront の定額 Free プラン、API は Lambda（入口は関数 URL か API Gateway。費用と Free プランとの組み合わせ方は着手時に確認）
   - ワークフロー型の候補: Lambda を定期起動（EventBridge Scheduler など。費用は着手時に確認）
   - SQLite は Lambda では残らない（書ける場所は一時領域だけ）。置き換え先を選択肢と推奨で示す（DynamoDB のオンデマンド、S3 にファイル、DB なしなど。アプリごとに決める）
   - リソースごとに、公式の料金ページで確かめた月額・無料枠の範囲と、月額上限との比較を表にする。ルールの「常時課金のもの」を使わないことを明記する（使うなら別に見積もりと了承）
   - CloudFront の定額 Free プラン（公式の料金ページ、2026-11-14 確認）: 配信ごとに月 $0、100 万リクエスト・100GB 転送まで、超過料金なし。WAF 5 ルールと S3 の保存 5GB 分のクレジットつき。ログ出力・独自のキャッシュ規則などは含まない
     - 未確認（着手時に公式で確認）: 上限を超えたときの挙動、配備定義から選べるか、1 アカウントで使える数
4. **MCP の案内**
   - aws-docs MCP（AWS の公式文書を引く道具）を使うと確認が正確になると伝え、有効化の手順を案内する: `.claude/settings.json` の `disabledMcpjsonServers` から `enabledMcpjsonServers` へ移し、Claude Code を再起動する。終わったら戻す。移したままコミットしない
   - Claude は `settings.json` を書き換えない。有効化されなければ context7 と Web 検索で公式の文書を確かめて進める
5. **上司が行う準備**（Claude はコピペ用の手順と配備定義を用意し、実行は上司が行う）
   1. AWS アカウントを作り、ルートユーザー（最初の管理者）に多要素認証を付ける。日常の操作にルートを使わない（管理用の利用者の作り方は着手時に確認）
   2. **予算アラートを最初に作る**: AWS Budgets の月額のコスト予算。金額は月額上限（ドル換算）、通知は実績の 50・80・100% と予測の 100%、宛先はメール
      - 通知だけの予算は無料。情報の更新は 1 日最大 3 回で請求の反映が遅れるため、通知の前に上限を超えうる。自動では止まらない（AWS Budgets 公式、2026-11-14 確認）
      - 配備定義（CloudFormation の `AWS::Budgets::Budget` など）で作る。書き方は着手時に確認
   3. GitHub との OIDC 連携と配備専用の役割を、配備定義（例 `infra/bootstrap/`）で 1 回だけ作る
      - ID プロバイダー: URL `https://token.actions.githubusercontent.com`、対象者 `sts.amazonaws.com`
      - 役割の信頼ポリシー: `token.actions.githubusercontent.com:aud` を `sts.amazonaws.com`、`:sub` を `repo:<所有者>/<リポジトリ>:ref:refs/heads/main`（か `:environment:<名前>`）に `StringEquals` で限定する。`repo:<所有者>/<リポジトリ>:*` のような広い指定にしない
      - 役割の権限は配備に要るものだけにする。拇印（証明書の指紋）の要否は着手時に IAM の公式文書で確認
      - 流し方（CloudShell かコンソールの CloudFormation から上司が実行）は着手時に確認。手順は `docs/architecture.md` に残す
6. **ファイルの生成（アプリ側）**。テンプレートに無い場所に作るので、テンプレートの更新では消えない
   - `infra/`: 配備定義。方式は了承を得て決める。全リソースにアプリ名のタグを付ける
   - 上限（ルールの「費用」）: Lambda の同時実行数・タイムアウト、ログの保存期間、公開の入口の回数制限
   - `.github/workflows/deploy.yml`: 最初は手動実行（`workflow_dispatch`）だけ。push での自動配備にしない
     - `permissions` は `id-token: write` と `contents: read`。認証は `aws-actions/configure-aws-credentials`（版はコミットの SHA で固定。入力は `role-to-assume`・`aws-region`）
     - 役割の ARN（AWS の資源の識別子）・リージョンは GitHub の変数か secrets に置き、ファイルに直接書かない
   - `app.mk`: `make deploy`・`make destroy`。手元に鍵を置かないため、GitHub Actions の手動実行を起動する形にする（例 `gh workflow run`。推測を含む案で、実アプリで確かめる）
   - `make lint && make test` と actionlint（GitHub Actions の書き方の検査）を通す
7. **配備と確認**
   - 了承を得てから、GitHub Actions の手動実行で配備する。手元からは配備しない
   - 実行ログに秘密の値が出ていないか、作られたリソースが見積もりの表と一致するかを確かめる
   - URL の疎通を確かめ、画面があれば Playwright MCP で動作を確認する
8. **破棄手順の確認**
   - 了承を得て `make destroy` を試す。試せないときは手順を記録し、理由を報告する
   - 破棄しても残るもの（予算、OIDC と役割、ログ、S3 のバケットなど）を `docs/architecture.md` に書く
9. **締め**
   - `/docs-sync` で `docs/architecture.md`・`docs/spec.md` を更新し、`/steering-close` で締める
   - 配備した月と翌月に請求画面を確かめるよう上司に依頼する
   - テンプレートへ戻すとよい点（動いた定義、つまずいた点、手順の直し）を報告する

## 判断基準
- 迷ったら費用がかからない方を選ぶ。月額上限を超えうる案は出さない
- 公式で確かめられない点は推測と明記し、上司に確認する
- 手順 2・3・5 の了承が無い、または予算アラートが無いうちは、手順 6 以降に進まない

## 禁止事項
- 了承なしにリソースを作ること。予算アラートより先にリソースを作ること
- 常時課金のリソース（ルールの「費用」の例）を、見積もりと了承なしに作ること
- 長期のアクセスキーを作ること、ローカルの鍵（`../.secrets/.env`）を本番に流用すること、秘密の値を読む・書く・ログに出すこと
- `.claude/settings.json` を書き換えること（MCP の有効化は案内だけ）
- 画面からの手作業でリソースを作ること（配備定義で作る）
- 破棄手順なしで完了とすること
