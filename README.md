# app-novel-writer

個人用 Web アプリ。FastAPI（Python）＋ React（TypeScript）＋ SQLite。
Claude Code で開発する前提の設定（CLAUDE.md・スキル・MCP・hook）を含む。

| 層 | 技術 |
|---|---|
| backend | FastAPI, SQLModel(SQLite), pydantic-settings, uv, ruff, mypy, pytest |
| frontend | Vite, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, oxlint, Prettier, Vitest |
| 開発環境 | Dev Container（Python 3.12 / Node 26 / Claude Code） |

## フォルダの置き方
```
~/dev/Project/             WSL（Ubuntu）のホームの下。C ドライブ側には置かない
├── .secrets/.env          APIキー（全リポジトリ共通・git 管理外）
└── app-novel-writer/        このアプリ
```

## セットアップ
0. 前提: WSL で開発する（準備と `new-app` での作り方は、テンプレートのリポジトリの README）
1. VS Code で**このリポジトリのフォルダ**（WSL 側）を開き「Dev Containers: Reopen in Container」
   - 初回に `../.secrets/.env` が空で作られる。キーを書いたら **Rebuild Container**
   - 書式は `../.secrets/README.md`、必要なキーは `.env.example`
2. コンテナ作成時に `make setup` と Playwright 用の Chrome 導入が自動で走る
3. Claude Code は**このリポジトリ直下で起動**する（`.claude/` と `.mcp.json` はそこからしか読まれない）
4. 初回だけプラグインを入れる（コンテナごとに必要。テンプレートの更新では入らない）:
   ```
   claude plugin install frontend-design@claude-plugins-official --scope project
   ```
   - 入れたあと `.claude/settings.json` の並びが変わることがある。変更は `git diff` で確認する
   - `modern-web-guidance` はプラグインではなくスキルとして同梱している（入れ直し不要）
5. `claude mcp list` で MCP の接続を確認（brave-search・github はキー設定後）

## よく使うコマンド
```
make dev      # http://localhost:5173 （API は :8000）
make lint     # lint・整形・型チェック
make test     # pytest ＋ Vitest
make format   # 自動整形
make lock     # 依存を変えたあと／テンプレート更新後に lockfile を合わせる
```

## Claude Code の設定・テンプレートの更新
設定の一覧（スキル・MCP・権限・hook など）と、テンプレートの更新手順は [`.claude/README.md`](.claude/README.md)（テンプレートの更新で最新になる）。

## ドキュメント
| 場所 | 内容 |
|---|---|
| `docs/` | 現在の仕様（常に最新だけ） |
| `.steering/` | 作業履歴と中断・再開用のメモ |
| `ideas/` | 会話で出た実装案 |

## AWS に載せるとき（将来）
コードは環境変数から設定を読むだけなので変更不要。キーは SSM Parameter Store（SecureString）に置く。
AWS の文書を調べる aws-docs MCP は止めてある（使い方は `.claude/rules/working-rules.md` の「止めている MCP の使い方」）。
