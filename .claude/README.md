# Claude Code 開発環境の説明（共通）

このファイルはテンプレートの更新（`copier update`）で届く。アプリ固有の説明は、ルートの `README.md`。

## Claude Code の設定
| 種類 | 内容 |
|---|---|
| CLAUDE.md | ルート（このプロジェクト固有の情報）・backend/・frontend/。働き方のルールは `.claude/rules/working-rules.md`（常に読み込まれる）、ドキュメント運用の細部は `.claude/rules/documents.md`（ideas・.steering・docs を触るときだけ読み込まれる）、クラウド配備の費用と秘密情報のルールは `.claude/rules/cloud-deploy.md`（`infra/`・`deploy*.yml`・`app.mk` などを触るときだけ読み込まれる） |
| スキル | 自作のもの（`requirements` 要件定義、`steering-*` 作業記録、`verify` 検証、`docs-sync`、`deploy-aws` AWS への配備（試行版。人が `/deploy-aws` と打ったときだけ動く） など）、`grill-me`（同梱・MIT, Matt Pocock）、`shadcn`（同梱・shadcn/ui 公式・MIT、`skills-lock.json` で取得元を記録、2026-11-08 取得。事前実行の行だけ `cd frontend &&` に変更）、`frontend-design`（Anthropic 公式プラグイン）、`modern-web-guidance`（同梱・Google Chrome チームの公式スキル・Apache-2.0、`SKILL.md` だけをコピー、2026-11-08 取得。ガイド本体は使うとき `npx` で取得される。Chrome 拡張機能用のスキルは含めない。使用統計は `DISABLE_TELEMETRY=1` で止めている）、skill-creator は claude.ai アカウントのものを使う。いずれも使うときだけ本文が読み込まれる |
| MCP | context7（ライブラリ文書）、playwright（画面確認）、brave-search（Web 検索）、github（リポジトリ・PR 操作）。aws-docs（AWS 文書）と chrome-devtools（Lighthouse での品質採点）は定義だけ置いて止めている。MCP は公式の配布元から npx/uvx で最新版を取得する（更新を受けるため版は固定しない）。uv だけは devcontainer で版を固定している |
| コンテキスト節約 | コマンド出力は 10,000 文字を超えるとファイルに逃がす（`bashOutputMaxChars`）、使わない MCP は止める |
| hook | ファイル編集後に ruff format / prettier で自動整形（Python は ruff check も行い、違反を Claude に知らせる） |
| ステータスライン | `.claude/statusline.sh`。モデル·思考の深さ │ フォルダ ブランチ（`*` は未コミットあり） │ 会話の記憶の使用率 │ 5時間の利用上限の消費率 |
| 通知音 | 処理の終了・許可待ちでターミナルのベルを鳴らす（`preferredNotifChannel: "terminal_bell"`）。画面から離れているときに鳴る |
| モデル | `opusplan`（計画モードでは Opus、それ以外の作業では Sonnet。`/model` でいつでも切り替えられる） |
| 画面 | 返答は日本語（`language`）、時刻は日本時間の24時間表記（`timeZone`・`timeFormat`）、文章は100文字で折り返す（`maxProseWidth`）、Ctrl+O で考えの要約を表示（`showThinkingSummaries`） |
| 権限 | 許可: make と、uv・npm の決まった操作、git・gh の読み取り、playwright・context7・brave-search、github MCP の読み取り系（任意のコード実行は許可しない）。拒否: どの階層の `.env` の読み取り、環境変数の一括表示（`env`/`printenv`/`export`/`set`）、`gh pr merge`・`gh repo delete`・強制 push、GitHub MCP の破壊系の操作（リポジトリ削除・マージ・push・ファイル直接更新など）。許可に無い操作は auto mode の自動判定を通る |

AWS へ配備するときは `/deploy-aws` を打つ（試行版。`disable-model-invocation: true` の設定で、Claude が自分の判断では呼ばない）。
費用と秘密情報のルールは `.claude/rules/cloud-deploy.md`。配備用のファイル（`infra/`・`.github/workflows/deploy.yml` など）はテンプレートには無く、スキルがアプリ側に作る。
確認を正確にするため、使う間だけ aws-docs MCP を有効にするとよい: `.claude/settings.json` の `disabledMcpjsonServers` から
`enabledMcpjsonServers` へ `"aws-docs"` を移して Claude Code を再起動し、終わったら戻す（移したままコミットしない）。

GitHub MCP を使うには `../.secrets/.env` に `GITHUB_MCP_PAT` を書く（未設定だと github だけ接続失敗になる）。

通知音を鳴らすには、Windows 側の VS Code のユーザー設定で `"accessibility.signals.terminalBell": { "sound": "on" }` にする
（既定の auto では鳴らない。「リモート [Dev Container]」タブではなく「ユーザー」タブで設定する）。

### auto mode の個人設定（各自で1回。プロジェクトの設定からは効かないため配れない）
サブエージェントの起動拒否や `.claude/` の編集の拒否を減らすには、`~/.claude/settings.json` に次を足す（`"$defaults"` で既定のルールを残す）。
```json
"permissions": { "defaultMode": "auto" },
"autoMode": {
  "environment": ["$defaults", "Source control: github.com/<自分のアカウント> and all repos under it"],
  "allow": [
    "$defaults",
    "Delegating implementation in repos under /workspaces/ to subagents is routine: creating/editing files in the working tree, running make lint/test/dev, starting and stopping local dev servers, and checking localhost with Playwright",
    "Deleting a file inside the working repository is allowed when an approved plan or the user's message names it",
    "Editing .claude/ or .mcp.json in the working repository is allowed when it is part of an approved plan"
  ]
}
```
足したあと `claude auto-mode config` で反映を、`claude auto-mode critique` で曖昧な文がないかを確かめる。
拒否された操作は `/permissions` の「Recently blocked」で選び、`r` で許可して再試行できる（その1回だけ）。

> 注意: キーは環境変数としてコンテナに渡るため、Bash 経由での読み取りを完全には防げない。
> 権限の拒否設定は「うっかり表示」を防ぐためのもの。

## CI（自動検査）
`.github/workflows/ci.yml`。GitHub に push すると、GitHub の Actions（GitHub が用意するサーバーで検査を動かす仕組み）で次を順に行う。結果はリポジトリの Actions タブで見る。
1. 秘密の混入検査（gitleaks。API キーなどがコミットに入っていないか、履歴ごと調べる）
2. `make setup` → `make lint` → `make test`

- 動くのは Pull Request と main への push だけ。文書だけの変更（`*.md`・`docs/`・`ideas/`・`.steering/`）では動かない
- 私有リポジトリでは無料枠（GitHub Free で月 $12 分。標準の Linux なら約 2,000 分）を使う。節約のため、同じブランチの古い実行は打ち切り、10 分で止める
- 秘密が見つかって失敗したら、その鍵は漏れたものとして無効にし、作り直す（コミットを消すだけでは足りない）
- 赤（失敗）のままにしない。手元で `make lint && make test` が通るのに CI だけ失敗するときは、ログを見て原因を直す
- アプリ固有のコマンドは `app.mk` に書く（`Makefile` が読み込む。テンプレートに無いファイルなので更新で消えない）
  - `Makefile` は直接編集しない（テンプレートの更新で書き換わり、衝突する）。既に足していたら、その部分を `app.mk` へ移し、`Makefile` はテンプレートのままに戻す

## コミット前の秘密検査（pre-commit フック）
コミットのたびに、gitleaks がステージした（`git add` した）内容に API キーなどが入っていないか調べ、見つかればコミットを止める。
CI の検査（push 後）より前に、手元で止めるためのもの。gitleaks は Dev Container の作成時に入る（版を固定し、ハッシュを照合して入れる）。
- フック（git がコミットの直前に動かすスクリプト）は `.githooks/pre-commit`。`make setup` が `git config core.hooksPath .githooks` で有効にする
- 1 回だけ飛ばす: `git commit --no-verify`。止めたいとき: `git config --unset core.hooksPath`（次の `make setup` でまた有効になる）
- 誤検知（秘密でないのに止まる）なら、出力の `Fingerprint:` の値を 1 行ずつ `.gitleaksignore` に書いてコミットする。本物なら取り除き、その鍵は無効にして作り直す
- 「gitleaks が無い」で止まったら Dev Container を作り直す（Rebuild Container）

## テンプレートの更新
このアプリはテンプレートから Copier で作られている（元の場所と版は `.copier-answers.yml`）。
版ごとの変更・消えるファイル・更新後に手でやることは `.claude/TEMPLATE_CHANGELOG.md`（更新で届く）。取り込んだら新しい版の節を読む。
```
git status                  # 変更が残っていたら先にコミット（残っていると更新できない）
uvx copier update           # テンプレートの新しい版を取り込む
make lock                   # 依存の一覧に lockfile を合わせる（これを忘れると make setup が止まる）
make setup && make lint && make test
git add -A && git commit    # lockfile も含めてコミット
```
- 取り込まれるのは共通のファイル（`.claude/`、`Makefile`、lint 設定など）。`docs/`・`backend/app`・`frontend/src` などアプリの中身は触られない
- 同じ場所をアプリとテンプレートの両方が変えていると、衝突の印（行頭に `<` が7個並ぶ行）が付く。手で直してからコミットする
- テンプレートで消されたファイルは、手を加えていても消える。気になるときは `git diff` で確認し、`git checkout` で戻せる
