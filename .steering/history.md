# 開発履歴（追記のみ）

| 日付 | 内容 | 記録 |
|---|---|---|
| 2026-11-11 | WSL 前提へ移行。devcontainer を Linux 用にし、new-app で 1 コマンドでアプリを作れるようにした（init-project スキルは廃止） | [20261111-wsl-new-app](20261111-wsl-new-app/) |
| 2026-11-14 | CI（アプリ用・テンプレート用）・秘密の混入検査・変更履歴・app.mk の受け口を追加（v0.4.0）。配備までのロードマップを案として採用 | [20261114-ci-foundation](20261114-ci-foundation/) |
| 2026-11-14 | 要件定義スキル（/requirements）・クラウド配備ルール（費用と秘密情報）・ワークフロー型の最小対応（app/jobs、make job）を追加（v0.5.0） | [20261114-requirements-and-rules](20261114-requirements-and-rules/) |
| 2026-11-14 | app.mk の手引き、過去の版からの更新検査、手元のコミット前の秘密検査（gitleaks・pre-commit フック）を追加（v0.5.1） | [20261114-hardening-v0-5-1](20261114-hardening-v0-5-1/) |
| 2026-11-14 | `/deploy-aws` 試行版を追加（v0.6.0。人が打ったときだけ動くスキル。Secret 方針の必須化・予算アラート先行・OIDC・破棄手順）。実アプリでの 1 周は次にやること | [20261114-deploy-aws-trial](20261114-deploy-aws-trial/) |
| 2026-11-21 | 自動 compact を 80% に早め、compact 前後の hook（要約方針の指示・tasklist の再注入）、Bash 安定化の env、ステータスラインの経過時間・変更行数を追加（v0.6.1） | [20261121-settings-tuning](20261121-settings-tuning/) |
| 2026-11-21 | 許可・拒否リストを見直し（Playwright など・読み取り系を許可、`.env` を全階層で拒否、`gh pr merge`・強制 push を拒否）、サブエージェントの任せ方をルール化（v0.6.2） | [20261121-permission-tuning](20261121-permission-tuning/) |
| 2026-11-22 | PR を出す基準を明文化（記録だけの PR は作らず次の作業の PR に別コミットで混ぜる。merge・タグは tasklist のチェック項目にしない）（v0.6.3） | [20261122-pr-criteria](20261122-pr-criteria/) |
