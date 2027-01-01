# タスク
- [x] 確認: gitleaks の入れ方（devcontainer 向け）、既存 devcontainer の作り、フックの置き場
- [x] app.mk の手引きを `CLAUDE.md.jinja` と `.claude/README.md` に追記
- [x] 過去の版からの更新検査を `check_template.sh` に追加（対象の版と理由を design.md に記録）
- [x] 手元の秘密検査（gitleaks の導入、pre-commit フック、`make setup` で有効化、README に無効化・誤検知の扱い）
- [x] 変更履歴 v0.5.1
- [x] `./scripts/check_template.sh` を通す
- [x] `/verify`（check_template.sh）と `/steering-close`
- [ ] 実地確認: 生成アプリでダミーの秘密のコミットがフックで止まる

## 次にやること
- PR を merge（上司）→ タグ v0.5.1 → app_personal_asset の更新 PR
- 実地確認（上司）: 生成アプリを Dev Container で開き直し（Rebuild）、gitleaks が入ること・偽の秘密のコミットが止まることを確かめる

## 中断メモ（どこまで進んだか・気になっている点）
- 2026-11-14: steering 作成。実装は未着手
- 2026-11-14: 実装完了（エージェント）。check_template.sh 成功（33 秒 → 70 秒）。フックの検査（偽の秘密で止まる・通常のコミットは通る・
  gitleaks が無いと止まる）は check_template.sh に自動検査として入れた。Dev Container の作り直しでの導入は Docker が要るため未確認
- 気になる点: gitleaks は CI の既定に合わせ 8.24.3（最新は 8.30.1）。arm64 のハッシュは公式 checksums.txt から写したもので実行は未確認
