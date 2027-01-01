# 設計
## 方針
- 静的サイトのまま完結させる。`import.meta.glob`（`?raw`）で `novels/**` をビルド時に取り込み、実行時に fetch しない
- 画面の切り替えは `react-router` のハッシュ方式（`#/...`）。静的配備でサーバーの転送設定が要らない
- 設定資料は `react-markdown`、novel.yaml は `yaml` で読む。本文（ルビ・段落）は自前で処理
- データの読み込みは `features/novels/` にまとめ、画面は読み込み済みの型だけを見る

## データ形式（正本は Git の Markdown／YAML／JSON）
```
novels/<slug>/
  novel.yaml            title, original(原作名), genre, status(serializing|completed), synopsis, episode_length
  episodes/001.md       frontmatter: title, date(公開日 YYYY-MM-DD)。本文は Markdown（段落は空行）
  logs/001.json         episode, date, result(published|carried_over|failed), rounds(修正回数 0-2),
                        scores{原作者,整合性,文章} 各1-5, note(持ち越し・失敗の理由／所見)
  author.md characters.md world.md plot.md lessons.md   設定資料（ある物だけ表示）
```
- 本文の記法: ルビ `｜漢字《かな》`、ダッシュ「―」(U+2015)、`……`・`――`
- 話番号はファイル名の数字。持ち越し・失敗の回は logs だけがあり episodes は無い

## 画面とパス（ハッシュ）
| パス | 画面 |
|---|---|
| `/` | ① 小説一覧 |
| `/novels/:slug` | ② 小説トップ |
| `/novels/:slug/episodes/:n` | ③ 本文 |
| `/novels/:slug/materials` | ⑤ 設定資料 |
| `/novels/:slug/logs` | ⑥ 執筆ログ |

## 変更するファイル
- 追加: `novels/sample-*/`、`frontend/src/features/novels/`（読み込み・型・画面）、`frontend/src/lib/ruby.tsx` 相当（本文処理）
- 変更: `frontend/src/App.tsx`（ルーター）、`frontend/vite.config.ts`（`server.fs.allow` で `novels/` を許可）、`frontend/package.json`
- 更新: `docs/spec.md`、`docs/architecture.md`

## 決めたこと（理由つき）
- 読み込みは API でなくビルド時: AWS 移行が静的ファイルのままで済み、`docs/requirements.md` の方針に合う
- ハッシュ方式のルーティング: S3 で転送設定を避けるため。見た目より移行の楽さを優先（上司了承）
- ダミー原稿は `novels/sample-*`: M3 で本物ができたら削除する
- 続き位置・文字サイズは localStorage（閲覧者のブラウザ内のみ。個人用で足りる）
- 見た目の方向性は「文庫本の書庫」（昼）と「夜の読書灯」（夜）。理由: 読むだけの個人サイトなので、装飾より読書体験と落ち着きを優先する
  - 配色: 生成りの紙色の地に墨色の文字、操作は藍、印や目印だけ朱（`--shu`）。ダークは温かい墨色の地に琥珀の操作色。グラデーション・影の多用はしない
  - 書体: 見出し・本文・あらすじは Noto Serif JP を同梱（`@fontsource`、400/600、分割配信で外部通信なし）。UI の細部はゴシック。本文は行間 2.1・字間 0.04em・`line-break: strict`・字下げ・段落間は控えめ
  - 形: 一覧と小説トップは CSS だけの縦書き表紙（題名から色相を決める）。目次は罫線の行、執筆ログは年表（縦線＋点）、採点は数字＋5つの点。本文は幅 42rem に絞り、章扉風の見出し
  - 機能・URL・データ形式は変えていない。`prefers-reduced-motion` を尊重、フォーカスは太い輪郭、先頭に「本文へ移動」

## 未決
- 見た目の方向性（`frontend-design` スキルで決め、上司の確認で調整）
