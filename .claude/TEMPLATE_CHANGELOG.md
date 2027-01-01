# テンプレートの変更履歴

このファイルはテンプレートの更新（`copier update`）で届く。テンプレートの版ごとに、何が変わったかを新しい順に書く。
アプリの変更履歴ではない（アプリ自身のものはルートに置く）。

書式（版ごと）
- 追加／変更: 主な変更
- 消したファイル（アプリからも消える）: 直前の版から消えた、アプリに配っていたファイル。無ければ「なし」
- 更新後に手でやること: 取り込んだあとに人がやること

## v0.6.3
### 追加／変更
- PR を出す基準を `working-rules.md` に追記: 記録だけの PR は作らず、merge 後の記録更新は次の作業の PR に別コミットで入れる。merge・タグなど PR 後の手順は tasklist のチェック項目にしない
- `steering-close` と `.steering/README.md` に同じ注意を追記

### 消したファイル（アプリからも消える）
- なし

### 更新後に手でやること
- なし

## v0.6.2
### 追加／変更
- 許可リストを追加: playwright・context7・brave-search、git・gh の読み取りだけのコマンド、github MCP の読み取り系（確認の回数を減らす）
- 拒否リストを強化: `.env` をどの階層でも拒否（これまでは作業フォルダ直下だけ）、環境変数の一括表示（`export`・`set` など）、`gh pr merge`・`gh repo delete`・強制 push
- `working-rules.md` にサブエージェントへの任せ方を追記（削除などは依頼文に入れない・拒否されたら報告する）
- `.claude/README.md` に auto mode の個人設定の手順を追加

### 消したファイル（アプリからも消える）
- なし

### 更新後に手でやること
- `~/.claude/settings.json` に auto mode の個人設定を足す（手順は `.claude/README.md`。各自で1回。プロジェクトの設定からは効かない）
- `.claude/settings.json` を手で変えているアプリは、更新時に衝突の確認が出るので内容を見て取り込む

## v0.6.1
### 追加／変更
- 自動 compact（会話の要約）を、文脈が 80% 埋まった時点で行うようにした（`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE`。満杯近くまで粘ると精度が落ちるため）
- compact の前後の hook を追加
  - `.claude/hooks/precompact.sh`: 要約で残すもの（`working-rules.md` §4 の4項目）を要約への指示として渡す
  - `.claude/hooks/post-compact-context.sh`: compact の直後に、最新の `.steering/*/tasklist.md` の「次にやること」を文脈へ戻す（無ければ何もしない）
- Bash の安定化: 既定タイムアウトを 2分→5分（`BASH_DEFAULT_TIMEOUT_MS`）、実行後に作業フォルダへ戻す（`CLAUDE_BASH_MAINTAIN_PROJECT_WORKING_DIR`）、作業中のアンケートを出さない（`CLAUDE_CODE_DISABLE_FEEDBACK_SURVEY`）
- ステータスラインの末尾に、セッションの経過時間と変更行数（例: `42m +120/-35`）を追加
- `showTurnDuration: true` を明示（1回の処理時間の表示。これまでも既定で有効）

### 消したファイル（アプリからも消える）
- なし

### 更新後に手でやること
- なし（`.claude/settings.json` を手で変えているアプリは、更新時に衝突の確認が出るので内容を見て取り込む）

## v0.6.0
### 追加／変更
- AWS への配備スキル `/deploy-aws` を追加（試行版。`.claude/skills/deploy-aws/SKILL.md`）
  - 人が `/deploy-aws` と打ったときだけ動く（`disable-model-invocation: true`。Claude が自分の判断では呼ばない）
  - 手順: 前提の確認 → Secret 方針（必須。了承まで先へ進まない）→ 構成と月額の見積もりの了承 → aws-docs MCP の有効化の案内 →
    上司の準備（予算アラートを最初に、GitHub との OIDC 連携と配備専用の役割）→ 配備用ファイルの生成 → GitHub Actions から配備 → 破棄手順の確認 → 締め
  - 費用と秘密情報のルールは `.claude/rules/cloud-deploy.md` を参照する（内容は重複させない）
  - 配備用のファイル（`infra/`・`.github/workflows/deploy.yml`・`app.mk` の `deploy`／`destroy`）はテンプレートでは配らず、スキルがアプリ側に作る。配備定義の方式は実アプリで 1 周してから確定版で決める
- `.claude/README.md` に `/deploy-aws` と、aws-docs MCP を使う間だけ有効にする手順を追記

### 消したファイル（アプリからも消える）
- なし

### 更新後に手でやること
- いつもの `make lock && make setup && make lint && make test` を行ってコミットする
- 配備はまだ不要なら何もしなくてよい。配備するときに `/deploy-aws` を打つ（先に `docs/requirements.md` の配備先・月額上限を決めておく）

## v0.5.1
### 追加／変更
- コミット前の秘密検査を追加。コミットのたびに gitleaks がステージした内容を調べ、API キーなどが見つかればコミットを止める
  - フックは `.githooks/pre-commit`。`make setup` が `git config core.hooksPath .githooks` で有効にする
  - gitleaks は Dev Container の作成時に `.devcontainer/install-gitleaks.sh` で入る（CI と同じ 8.24.3。ハッシュを照合して入れる）
  - 飛ばし方・誤検知の扱い（`.gitleaksignore`）は `.claude/README.md` の「コミット前の秘密検査」
- `CLAUDE.md` と `.claude/README.md` に「アプリ固有の make コマンドは `Makefile` を直接編集せず `app.mk` に書く」と、既に足していた場合の直し方を追記
- テンプレート側の検査で、直前の版に加えて過去の版（v0.3.0 と、直前の版の 1 つ前）からの更新も確かめるようにした（アプリには影響しない）

### 消したファイル（アプリからも消える）
- なし

### 更新後に手でやること
次の順で行う（`make setup` でフックが有効になり、gitleaks はコンテナの作成時に入るため、作り直す前にコミットすると「gitleaks が無い」で止まる）
1. いつもの `make lock && make setup && make lint && make test` を行う（まだコミットしない）
2. Dev Container を作り直す（VS Code で「Dev Containers: Rebuild Container」）。未コミットの変更は消えない
3. コミットする（このとき初めてフックが動く）
- `Makefile` にアプリ固有のコマンドを足していたら、その部分を `app.mk` へ移し、`Makefile` はテンプレートのままに戻す

## v0.5.0
### 追加／変更
- 要件定義のスキル `/requirements` を追加。目的・種類（Web 型／ワークフロー型）・配備先・月額上限・データの残し方などを質問で決め、
  `docs/requirements.md`（アプリ側で作る）に書き、最初の作業（`.steering`）の案まで出す
- クラウド配備のルール `.claude/rules/cloud-deploy.md` を追加（費用と秘密情報。配備関連のファイル `infra/`・`deploy*.yml`・`app.mk` などを触るときだけ読み込まれる）
- 働き方のルールに「クラウド配備は `/deploy-*` から始め、使わない場合も秘密情報の方針と費用の確認を先に提案する」を追加
- 働き方のルールの「コミット前のメール確認」に、clone した他アプリの作業フォルダも対象だと明記
- ワークフロー型（画面なしで定期またはきっかけで動く処理）の最小対応: `backend/CLAUDE.md` に `app/jobs/` の置き場と書き方、
  `Makefile` に `make job NAME=<名前>`
- `docs/requirements.md` の役割を `documents.md`・`docs-sync`・`steering-start`・`CLAUDE.md`（最初に読む）に追記
- 新しく作るアプリの `docs/architecture.md` の記述を事実に直した（S3 は恒久的な無料枠ではない、SQLite はそのまま Lambda に載らない）

### 消したファイル（アプリからも消える）
- なし

### 更新後に手でやること
- いつもの `make lock && make setup && make lint && make test` を行ってコミットする
- `CLAUDE.md` の「最初に読む」をアプリで書き換えていると衝突しうる。衝突の印が残っていたら手で直す
- `docs/architecture.md` は更新では変わらない。次の 2 行が残っていたら直す
  - 「AWS 無料枠（S3 等）で公開しやすい」→「S3 などに置いて少額で公開しやすい（S3 は恒久的な無料枠ではない）」
  - SQLite の理由に「ファイルに書く方式なので Lambda などにはそのまま載らない。本番の DB はアプリごとに要件定義で決める」を足す
- `docs/requirements.md` が無ければ、`/requirements` を 1 回通して作る（配備先・月額上限は「未定」でもよい）

## v0.4.0
### 追加／変更
- アプリの CI（`.github/workflows/ci.yml`）を追加。PR と main への push で、秘密の混入検査（gitleaks）→ `make setup` → `make lint` → `make test` を行う
  - 無料分数の節約のため、文書だけの変更（`*.md`・`docs/`・`ideas/`・`.steering/`）では動かさず、同じブランチの古い実行は打ち切る。10 分で打ち切る
- `Makefile` の最後に `-include app.mk` を追加。アプリ固有のコマンドは `app.mk` に書く（テンプレートに無いファイルなので更新で消えない。無ければ何もしない）。`make help` に `app.mk` のコマンドも出る
- このファイル（`.claude/TEMPLATE_CHANGELOG.md`）を追加
- `new-app` で作るリポジトリに Dependabot alerts（依存パッケージの脆弱性の通知）を有効にする。自動で更新 PR を作る機能は使わない

### 消したファイル（アプリからも消える）
- なし

### 更新後に手でやること
- いつもの `make lock && make setup && make lint && make test` を行ってコミットする
- push が `refusing to allow an OAuth App to create or update workflow` で拒否されたら、WSL のターミナルで
  `gh auth refresh -h github.com -s workflow` を実行してから push し直す（CI の設定ファイルを送るには `workflow` 権限が要る）
- push すると GitHub の Actions タブで CI が動く。赤（失敗）なら原因を直す
- 既存のアプリで脆弱性の通知を受けたいときは、WSL のターミナルで `gh api -X PUT repos/k3486/<アプリ名>/vulnerability-alerts` を実行する（1 回だけ）
- リポジトリが組織（organization）のものなら、gitleaks に無料のライセンスキーが要る（個人のリポジトリでは不要）

## v0.3.0
### 追加／変更
- WSL 前提へ移行。Dev Container を Linux 用にした（PowerShell を使わない）
- `new-app` で 1 コマンドでアプリを作れるようにした（テンプレート側の道具）
- 働き方のルールに「コミット前にメールアドレスが非公開用か確認する」を追加

### 消したファイル（アプリからも消える）
- なし（`init-project` スキルはテンプレート専用で、アプリには配っていなかった）

### 更新後に手でやること
- Windows 側でなく WSL の中にアプリを置いて開き直す（README の「開発環境」）

## v0.2.0
### 追加／変更
- 画面づくりのスキル（`shadcn`・`modern-web-guidance`）と MCP（chrome-devtools は定義だけで停止）を追加
- `make lock` を追加（更新後に lockfile を合わせる）。`make setup` は lockfile とずれていたら止まる
- 許可するコマンドを絞り、GitHub MCP の破壊系の操作を拒否。uv の版を固定。lint と型チェックを厳しくした
- `.claude/README.md` を追加（Claude Code の設定の説明）

### 消したファイル（アプリからも消える）
- なし

### 更新後に手でやること
- `make lock` を実行して lockfile をコミットする

## v0.1.0
### 追加／変更
- 最初の版。Copier のテンプレート化（FastAPI ＋ React ＋ SQLite、Claude Code の設定、働き方のルール）

### 消したファイル（アプリからも消える）
- なし

### 更新後に手でやること
- なし
