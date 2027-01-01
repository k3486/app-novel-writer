# 設計

## 方針
- 最小の変更。新しい設定項目・汎用化は作らない
- gitleaks は CI（ci.yml.jinja）で使っている版・入れ方と整合させる。入れ方は公式 README と、devcontainer の既存の作りを調べて決める

## 変更するファイル（想定。分類は共通／テンプレート専用）
| ファイル | 分類 | 備考 |
|---|---|---|
| `CLAUDE.md.jinja`、`.claude/README.md` | 共通 | app.mk の手引き |
| `scripts/check_template.sh` | テンプレート専用 | 過去の版からの更新検査 |
| `.devcontainer/` 配下（Dockerfile 等）、`Makefile`（`make setup` でフック有効化）、フック本体 | 共通 | 場所は既存の作りを調べて決める |
| `.claude/TEMPLATE_CHANGELOG.md` | 共通 | v0.5.1 |

## 決めたこと（理由つき）
- 検査対象の過去の版を絞る: 全版だと実行時間が伸びる。実際に版を飛ばして更新されうる範囲に限る（決定は着手時に design.md へ追記）
- フックは「ステージした内容」だけを検査: 速く、誤検知の影響が小さい

## 着手時に決めたこと（2026-11-14、理由つき）
### gitleaks の入れ方（`.devcontainer/install-gitleaks.sh`、共通）
- 版は **8.24.3**。CI の `gitleaks/gitleaks-action@e0c47f4…`（v3.0.0）は `GITLEAKS_VERSION` 未指定だと 8.24.3 を使う
  （action の `src/index.js` に `process.env.GITLEAKS_VERSION || "8.24.3"` とあることを確認）。手元と CI で検出結果をそろえるため同じ版にする
  - 最新は 8.30.1（2026-03-21）。両方を上げるかは上司の判断事項（CI に `GITLEAKS_VERSION` を足せば上げられる）
- 取得元は公式の GitHub Releases（`gitleaks_8.24.3_linux_{x64,arm64}.tar.gz`）。公式の `gitleaks_8.24.3_checksums.txt` から写した
  SHA-256 と照合し、合わなければ入れずに止める。x64 は実際に取得して `sha256sum` が一致し、`gitleaks version` が 8.24.3 を返すことを確認。
  arm64 のハッシュは checksums.txt から写したもの（arm64 の機械での実行は未確認）
- 公式 README の案内（pre-commit フレームワーク、Docker、Homebrew、go install）は使わない。pre-commit フレームワークは Python の道具が
  1 つ増え、go install は Go が要る。単体のバイナリを版固定・ハッシュ照合で入れるのが最小
- 入れる先は `/usr/local/bin`（VS Code の git 操作など、どの経路のコミットからも PATH で見つかるように）。引数で先を変えられるのは
  `check_template.sh` で同じスクリプトを検査するため
- `devcontainer.json.jinja` の `postCreateCommand` で uv の導入の直後に実行する。テンプレート自身の `devcontainer.json` には入れない（範囲外）

### フックの置き場（`.githooks/pre-commit`、共通）
- `.githooks/` に置き、`make setup` が `git config core.hooksPath .githooks` で有効にする。`.git/hooks/` は git 管理外でテンプレートから配れない。
  pre-commit フレームワークは上の理由で使わない
- 中身は公式の `.pre-commit-hooks.yaml`（`gitleaks-system`）と同じ `gitleaks git --pre-commit --redact --staged --verbose`（ステージした内容だけ、値は伏せる）
- gitleaks が無いときは **止める**（黙って通さない）。更新直後は Dev Container を作り直すまでコミットできないため、変更履歴の
  「更新後に手でやること」に順番（lock/setup/lint/test → 作り直し → コミット）を書いた
- 無効化は `git commit --no-verify`（1 回）または `git config --unset core.hooksPath`。誤検知は `.gitleaksignore` に Fingerprint を書く
  （gitleaks README の「.gitleaksignore」）。アプリの `README.md` はアプリ固有（更新で届かない）ため、案内は `.claude/README.md` に書いた
- `make setup` は git のリポジトリの外では有効化を飛ばして案内を出す（CI の `make setup` でも害はない）

### 過去の版からの更新検査（`check_template.sh`）
- 対象は **直前の版（v0.5.0）＋ v0.3.0（固定）＋ 直前の版の 1 つ前（今は v0.4.0）**。追加は最大 2 つ
  - v0.3.0: WSL 前提へ移行し `new-app` でアプリを作るようになった版。それより前の版のアプリは手で移す前提で、更新の対象とする最古の版
  - 直前の版の 1 つ前: 1 版飛ばしの更新（取り込み忘れ）が一番起きやすい。版が増えても自動でずれる
  - 今は v0.3.0〜v0.5.0 の全タグを覆う。v0.1.0・v0.2.0 は除外（PowerShell 前提の Dev Container で、更新より作り直しが現実的）
- 各版で、既存の検査と同じこと（消えたファイルが変更履歴にあるか、衝突の印・.rej が無いか、app.mk・infra/ が残るか、app.mk の読み込み、
  lock/setup/lint/test）を行う。消えたファイルは、その版より新しい全節の「消したファイル」と照合する
- 実行時間（手元、uv・npm のキャッシュあり）: 変更前 33 秒 → 変更後 70 秒（追加の 2 版で約 30 秒、フックの検査で数秒）

### フックの検査（`check_template.sh` に自動検査として入れた）
- 生成したアプリで `make setup` 後に `core.hooksPath` を確認 → gitleaks が無いと止まること → 配られる `install-gitleaks.sh` で一時フォルダに
  入れる（ハッシュ照合を含む）→ 全ファイルの最初のコミットが通る（テンプレートの中身の誤検知が無いことも兼ねる）→ 偽の秘密
  （`AKIA` ＋乱数 16 文字。AWS のアクセスキーの形だが本物ではない。その場で作り、一時フォルダの中にだけ置く）のコミットが
  `aws-access-token` で止まり、出力に値が出ないこと
- ネットワーク（GitHub Releases）が要るが、検査は既に uvx・npm でネットワークを使っているので追加の前提にはならない
- Dev Container の作り直しでの実地確認（postCreateCommand で実際に入るか）は Docker が要るため検査に入れられない。手順:
  生成アプリを VS Code で開いて Rebuild Container → `gitleaks version` が 8.24.3 → `git config core.hooksPath` が `.githooks`
