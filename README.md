# app-template

個人用 Web アプリの標準テンプレート（Copier 形式）。FastAPI（Python）＋ React（TypeScript）＋ SQLite。
Claude Code で開発する前提の設定（CLAUDE.md・スキル・MCP・hook）を含む。

このファイルはテンプレート自身の説明。アプリに配られる README は `README.md.jinja`（セットアップ、コマンド、Claude Code の設定はそちらに書く）。

## 開発環境（WSL 前提）
開発は Windows の WSL2（Ubuntu）上で行う。フォルダの置き方:
```
~/dev/Project/             WSL のホームの下（C ドライブ側には置かない）
├── .secrets/.env          APIキー（全リポジトリ共通・git 管理外）
├── app-template/          このテンプレート
└── <アプリ名>/            各アプリ
```
- C ドライブ（`/mnt/c/...`）に置くと、WSL では動かない・遅くなる
- Dev Container の中ではアプリを作らない（コンテナの外に保存されず、作り直すと消えるおそれがある）

### 1回だけの準備
Windows 側で WSL2（Ubuntu）と Docker Desktop（設定の「WSL integration」で Ubuntu を有効）を入れてから、**Ubuntu のターミナル**で実行する。
```
curl -LsSf https://astral.sh/uv/install.sh | sh                  # uv（Python の道具）
sudo apt update && sudo apt install -y gh                         # GitHub の道具
gh auth login                                                     # ブラウザでログイン（GitHub.com → HTTPS → Y → ブラウザ）
gh auth setup-git                                                 # git の push にも同じログインを使う
git config --global user.name "k3486"
git config --global user.email "$(gh api user --jq .id)+k3486@users.noreply.github.com"   # 非公開用のメールアドレス（実際のアドレスだと push が拒否される）
mkdir -p ~/dev/Project
git clone https://github.com/k3486/app-template.git ~/dev/Project/app-template   # このテンプレート（初回だけ）
```
- VS Code に拡張機能「WSL」と「Dev Containers」を入れる
- 入れたら Ubuntu のターミナルを開き直す（uv の PATH が反映される）

### new-app コマンドを登録する（1回だけ）
```
echo "alias new-app='~/dev/Project/app-template/scripts/new-app.sh'" >> ~/.bashrc && source ~/.bashrc
```

## 新しいアプリを作る
Ubuntu のターミナルで実行する（場所はどこでもよい）。
```
new-app <新しい名前>      # 名前は小文字・数字・ハイフン（例 ai-news-dashboard）
```
次の処理を自動で行う。
1. GitHub に空の private リポジトリ `k3486/<名前>` を作る
2. 公開済みの最新の版のテンプレートから `~/dev/Project/<名前>` にアプリを生成する
3. `git init`・最初のコミット・push（最初のコミットは更新 `copier update` に必須）。push で CI（自動検査）が動く
4. 依存パッケージの脆弱性の通知（Dependabot alerts）を有効にする（自動で更新 PR を作る機能は使わない）
5. VS Code でそのフォルダを開く

- 始める前に、gh のログインに `workflow` 権限（CI の設定ファイルを push するのに要る）があるか確かめる。無ければ `gh auth refresh -h github.com -s workflow` と表示される

- 失敗すると、どこまで進んだか・戻し方が表示される。表示のコマンドをコピペして戻し、もう一度実行する
- 続きの手順（Reopen in Container、キー、プラグイン）は、作ったアプリの README を見る
- 取得元を変えて試すとき（タグ付け前の手元の変更を確かめる）: `APP_TEMPLATE_SRC=~/dev/Project/app-template new-app <名前>`
  （手元の内容でなく最新のタグの版が使われる。コミットしてタグを付けたものだけが対象）

## テンプレートを改善してアプリに届ける
テンプレートを直しても、**アプリには自動では届かない**。「直す → 検査 → 版を付けて公開 → アプリで取り込む」の順に行う。
各段階は Claude に頼める。ただし Claude はコミット・push を指示があるときだけ行うので、段階ごとに指示する。
- ②③: 「テンプレートを検査して、問題なければコミットしてください」
- ④: 「v0.3.0 のタグを付けて push してください」（上げ幅は変更の大きさから Claude が案を出せるが、決めるのは自分）
- ⑤: アプリのフォルダで Claude を起動し、「テンプレートの新しい版を取り込んでください」。アプリごとに行う（まとめては更新されない）
- Dev Container の中の Claude は `gh` を使えない。GitHub のリポジトリ作成・削除は WSL のターミナルで行う

### ① テンプレートを直す
`~/dev/Project/app-template` で変更する（Claude に頼んでもよい）。

### ② 検査する（「通す」とは、この検査が成功すること）
```
cd ~/dev/Project/app-template
./scripts/check_template.sh
```
- 試しにアプリを 1 つ作り、`make setup`・`make lint`・`make test` と、前の版からの更新まで確認する（数分かかる）
  - ほかに、アプリの CI の設定（`ci.yml`）の書き方、変更履歴の「消したファイル」の書き漏れ、アプリが足したファイル（`app.mk`・`infra/` など）が更新で消えないことも確かめる
- GitHub に push すると、同じ検査が GitHub の Actions でも動く（`.github/workflows/template-check.yml`。アプリには配らない）
- 最後に `OK: テンプレートの検査に成功` と出れば合格。`NG: …` や赤いエラーなら、直してからやり直す

### ③ コミットする
```
git add -A && git commit -m "feat: 何を直したか"
```

### ④ 版のタグを付けて GitHub に送る（これで公開）
先に `.claude/TEMPLATE_CHANGELOG.md` の一番上に新しい版の節を書いてコミットする（アプリに届く変更履歴）。
「追加／変更」「消したファイル（アプリからも消える。無ければ「なし」）」「更新後に手でやること」を書く。
消したファイルの書き漏れは ② の検査で見つかる。Claude に頼むときは「v0.3.0 の変更履歴を書いてください」。

ブランチで作業して Pull Request でマージする場合は、マージしたあと `git switch main && git pull` で main に移ってから行う。
```
git tag                      # 今までの版を確認（例 v0.2.0）
git tag v0.3.0               # 次の版。小さな直しは v0.2.1、機能追加は v0.3.0
git push origin main v0.3.0  # 変更とタグの両方を送る
```
- **タグを付けて送らないと、アプリにも `new-app` にも届かない**（コミットだけでは公開されない）
- 以降の `new-app` は、この最新の版でアプリを作る

### ⑤ 作ってあるアプリに取り込む
アプリごとに行う。手順はアプリの `.claude/README.md` の「テンプレートの更新」。要点は次のとおり。
```
cd ~/dev/Project/<アプリ名>
git status                   # 変更が残っていたら先にコミット
uvx copier update            # 新しい版を取り込む
make lock && make setup && make lint && make test
git add -A && git commit -m "chore: テンプレートを更新"
```

## ファイルを足す・変えるときのルール
`CLAUDE.md` の「ファイルを足す・変えるとき」を参照。要点は次のとおり。
- ファイルは「共通」「アプリ固有」「テンプレート専用」のどれか。一覧は `copier.yml` のコメント
- アプリ名を含むファイルは `.jinja` にして `{{ app_name }}` を使う
- ファイルを消すと、アプリからも消える（手を加えていても）

## 構成
| 場所 | 内容 |
|---|---|
| `copier.yml` | 質問（アプリ名）と、配るファイルの分類 |
| `*.jinja` | アプリ名を差し込んで配るファイル。同名の素のファイルがあれば素のほうは無視される |
| `scripts/check_template.sh` | テンプレート専用。生成して検査する |
| `.github/workflows/ci.yml.jinja` | アプリの CI（共通）。`.jinja` にしているのは、素の `.yml` だとこのリポジトリでも動いて失敗するため |
| `.github/workflows/template-check.yml` | テンプレート自身の CI（配らない）。`check_template.sh` を動かす |
| `.claude/TEMPLATE_CHANGELOG.md` | テンプレートの変更履歴（共通）。版を付けるときに書く |
| `.steering/`・`ideas/` | テンプレート自身の作業記録と案（アプリには配られない。`README.md` と見本だけ配る） |
