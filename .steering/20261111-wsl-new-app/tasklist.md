# タスク
- [x] devcontainer.json.jinja の initializeCommand を Linux 用にする
- [x] scripts/new-app.sh を作る
- [x] README.md（テンプレート用）を書き換える
- [x] README.md.jinja（アプリ用）を書き換える
- [x] check_template.sh に検査を足す
- [x] new-app.sh の構文・名前検査・失敗時表示を試す
- [x] ./scripts/check_template.sh を通す（/verify）
- [x] new-app の通し試験（上司が WSL で実施。成功）
- [x] 再発防止（試験で見つかった GH007: 非公開メール未設定）: new-app にメール・同名リポジトリの事前確認、working-rules に確認ルール、README の手順修正
- [x] /steering-close

## 次にやること
- 版のタグ（案: v0.3.0）を付けて push する（上司の指示待ち）。届けるまで、new-app で作るアプリは旧版のまま
- 試験用リポジトリ zz-newapp-test の削除・delete_repo 権限の取り消しは上司が WSL で実施

## 中断メモ（どこまで進んだか・気になっている点）
- 完了。通し試験は成功（本物の GitHub で作成・生成・push・VS Code 起動まで確認）
- 振り返り: 通し試験で、git のメールが実アドレスだと GitHub が push を拒否する（GH007）と判明 → なぜ: README に「登録したメール」と書いていた／コミット前の確認が無かった → 次から: new-app が事前確認、working-rules にコミット前の確認を追加（反映済み）
- 範囲外で気づいた init-project スキル（旧手順のまま）は、new-app に置き換わるため廃止
