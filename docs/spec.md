# 仕様（現在）

> このファイルは**今の仕様だけ**を書く。変わったら書き換える（履歴は `.steering/history.md`）。
> 最終更新: 2027-01-01

## 概要
Claude Code が書いた日本語の二次創作小説を読む、読むだけの静的サイト。原稿（`novels/`）をビルド時に取り込み、実行時の通信はしない。現時点の原稿は画面確認用のダミー2本（`novels/sample-long`・`sample-short`）。

## 画面
パスはハッシュ方式（例 `http://localhost:5173/#/novels/sample-long`）。端末のライト／ダーク設定に従う。本文・見出しは同梱の明朝体（Noto Serif JP）で表示し、外部への通信はしない。

| パス | 画面 | 内容 |
|---|---|---|
| `/` | 小説一覧 | 題名・状態（連載中／完結）・原作・ジャンル・話数・最新話の日付。最新話が新しい順 |
| `/novels/:slug` | 小説トップ | あらすじ、「第1話から読む」または「前回の続き（第N話）」、設定資料・執筆ログへのリンク、目次（日付・文字数） |
| `/novels/:slug/episodes/:n` | 本文 | ルビ表示、文字サイズ（5段階。90〜150%）、前後の話への移動。読んだ話と文字サイズをブラウザに記憶 |
| `/novels/:slug/materials` | 設定資料 | 作風ガイド・登場人物・世界観・プロット・伏線・次に活かすこと（あるものだけ）をタブで表示 |
| `/novels/:slug/logs` | 執筆ログ | 新しい話から。結果（公開／持ち越し／失敗）・修正回数・観点ごとの採点（4未満は強調）・理由 |

存在しない小説・話は「見つかりません」と一覧への導線を出す。

## 原稿の形式（`novels/<slug>/`）
| ファイル | 内容 |
|---|---|
| `novel.yaml` | `title`・`original`（原作）・`genre`・`status`（`serializing`／`completed`）・`synopsis`・`episode_length` |
| `episodes/NNN.md` | 先頭に frontmatter（`title`・`date`）、本文は空行で段落を分ける。ルビは `｜漢字《かな》` |
| `logs/NNN.json` | `episode`・`date`・`result`（`published`／`carried_over`／`failed`）・`rounds`・`scores`（観点→1〜5）・`note`。持ち越し・失敗の回は本文なし |
| `author.md` `characters.md` `world.md` `plot.md` `lessons.md` | 設定資料（Markdown。あるものだけ表示） |

- `novel.yaml` が無いフォルダと、`_` で始まるフォルダは小説として扱わない
- 形式が壊れたファイルは、パスつきのエラーでビルド・テストが止まる

## API
| メソッド | パス | 応答 | 内容 |
|---|---|---|---|
| GET | `/api/health` | `{"status":"ok","database":"ok"}` | API と DB 接続の確認 |

## データ
テーブルなし。小説の原稿は DB でなく `novels/` のファイルが正本。

## 設定（環境変数）
| 名前 | 既定値 | 内容 |
|---|---|---|
| `DATABASE_URL` | `sqlite:///<リポジトリ>/data/app.db` | DB の接続先 |
| `APP_NAME` | `app-novel-writer` | API のタイトル |
| `ANTHROPIC_API_KEY` | なし | Anthropic の API キー。空でなければこちらを優先して使う |
| `OPENAI_API_KEY` | なし | OpenAI の API キー。Anthropic のキーが空のときに使う |
