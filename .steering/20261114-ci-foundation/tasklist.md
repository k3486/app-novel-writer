# タスク
- [x] 確認: gh の `workflow` 権限、GitHub 公式の無料分数、gitleaks の入れ方と利用条件、Dependabot の `uv.lock` 対応、app-template の公開／私有
- [x] `ci.yml.jinja` を作成（`{% raw %}`、1 ジョブ、キャッシュ、文書変更の除外、gitleaks）
- [x] `template-check.yml` を作成し、`copier.yml` の `_exclude` に追加
- [x] `Makefile` に `-include app.mk`
- [x] `.claude/TEMPLATE_CHANGELOG.md` を作成（v0.1.0〜v0.3.0 は要約、v0.4.0 を追記）
- [x] `check_template.sh` に検査を追加（ci.yml の有無・中身、変更履歴の消したファイル記載、アプリが足したファイルの保持）
- [x] `new-app.sh` に `workflow` 権限の事前確認と Dependabot alerts の有効化
- [x] `.claude/README.md`・`README.md` を更新
- [x] `./scripts/check_template.sh` を通す
- [x] `/verify`（check_template.sh）と `/steering-close`
- [x] 実地確認（上司）: app-template の main（template-check）と app_personal_asset の更新 PR #3（ci）が緑。template-check は 51 秒。PR #3 は merge 済み

## 次にやること
- なし（v0.4.0 は完了）。次は v0.5.0（/requirements、cloud-deploy.md、ワークフロー型の最小対応）。案は ideas/20261114-deploy-roadmap.md

## 中断メモ（どこまで進んだか・気になっている点）
- 2026-11-14: 実装完了（Opus エージェント）。`./scripts/check_template.sh` 成功（v0.3.0 からの更新検査を含む）。未コミット
- 確認結果（着手時の未決）
  - gh の `workflow` 権限: `gh auth login` で「git にも同じログインを使う」を選ぶと付く（gh のソース `pkg/cmd/auth/shared/git_credential.go`）。最小の既定は repo・read:org・gist だけ。new-app で `gh api -i user` の `X-OAuth-Scopes` を見て確認する
  - 無料分数: GitHub Free の私有リポジトリは月 $12 分の利用枠（公式。分ではなく金額）。標準 Linux（$0.006/分）なら約 2,000 分（計算）。公開リポジトリは無料
  - gitleaks: `gitleaks/gitleaks-action@v3`（v3.0.0 = e0c47f4…、2026-05-30）。個人アカウントのリポジトリはライセンス不要、組織は無料ライセンスキーが要る。PR コメントと結果ファイルの保存は止めた
  - Dependabot: 2025-12-16 の公式 changelog で uv の security alerts・updates に対応。`uv.lock` の推移的依存まで見るかは公式文書で未確認（Web の二次情報では見ている）。`PUT /repos/{owner}/{repo}/vulnerability-alerts` で alerts と dependency graph が有効になる（公式）
  - app-template: 未認証の API で Not Found → 私有（推測。存在はしている前提）。k3486 は個人（User）アカウント
  - actionlint: PyPI の `actionlint-py==1.7.12.25`（第三者の包装。中身は公式の actionlint 1.7.12）を `uvx` で入れ、check_template.sh で ci.yml と template-check.yml を検査
- 気になっている点: gitleaks-action が最初の push（履歴 1 コミット）で正しく動くか、copier update が CI 上で git の名前を要るか（template-check.yml で念のため設定）は実地確認で分かる
