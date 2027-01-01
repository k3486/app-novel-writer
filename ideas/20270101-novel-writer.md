# 小説自動執筆＋閲覧 Web アプリ
状態: 採用（M1 → .steering/20270101-app-foundation、M2 → .steering/20270101-viewer-screens。M3 以降は段階ごとに steering を作る）

## 背景
- Claude Code を定期実行して日本語の二次創作小説を書かせ、複数の小説を1つの Web アプリで読みたい
- 小説ごとにジャンル・長短・原作が違う。原作の作風を崩さないことが最重要
- 執筆時は統括（メイン）が進捗管理・改善ループ・指示出しを行い、作業はサブエージェントが行う
- 2027-01-01 に grill-me で上司と合意（24問）

## 案
### 決めたこと（上司）
| 項目 | 決定 |
|---|---|
| 費用 | Claude 利用料はサブスク（Pro）内。API 従量課金は使わない（実行環境に `ANTHROPIC_API_KEY` を置かない） |
| Web | 最初は読むだけ・自分だけ閲覧。React でビルド時に Markdown を取り込み静的化。FastAPI は本番で使わない |
| 配備 | 当面ローカル。AWS は軌道に乗ってから上司が判断。静的ファイルだけで動く作りにして移行しやすくしておく（将来案: S3+CloudFront＋簡易パスワード） |
| 画面 | ①小説一覧 ②小説トップ（あらすじ・目次）③本文（文字サイズ・前後移動・続き位置の記憶）⑤設定資料（全部見せる。プロット・伏線も）⑥執筆ログ（採点・持ち越し理由） |
| 進め方 | まずダミー原稿で画面を確認し、その後に執筆の仕組み |
| リポジトリ | Copier（v0.6.3、app_name=app-novel-writer）で生成し直し、Web と執筆を1リポジトリに同居 |
| ルール分離 | `novels/WRITER.md` が執筆時の CLAUDE.md 相当。開発用 CLAUDE.md に1行で案内。定期実行の自動コミット許可は WRITER.md で `novels/` に限定 |
| 原作情報 | 上司が原作名＋要点を渡し、原作者ロールが Web 調査で補って作風ガイドを作る。原作本文の大量保存はしない |
| 新作 | 上司が対話で `/novel-new` → 原作者→設定→プロット担当が設定一式 → 上司承認 → 連載開始 |
| 毎話 | 1回＝1話。統括→プロット担当（今話）→執筆（Opus）→textlint→校正3並列（原作者[Opus]／整合性／文章・読者目線）→修正→公開。既定モデルは Sonnet |
| 品質ゲート | 観点ごと5段階、全観点4以上で公開。修正は最大2回、未達は公開せず持ち越して理由を記録 |
| 長さ | 既定 3,000〜4,000字（小説ごとに変更可）。短編は1〜数話で完結 |
| 改善ループ | 毎話末に統括が `lessons.md` へ追記し、次話の執筆・校正が必ず読む。感想は `/novel-feedback` か直接記入 |
| 実行基盤 | Claude の routines（クラウド定期実行）をまず試運転。ダメなら自宅 PC の cron + `claude -p`。1日1話・深夜3時 |
| 反映 | routines は `claude/` ブランチへ push → 変更が `novels/**` だけなら自動マージ。コード変更は自動反映しない |
| 記法 | ルビ `｜漢字《かな》`、ダッシュは「―」(U+2015) に統一、`……`・`――` は2つ続け |
| 導入 | textlint 16＋preset-japanese（小説向けに一部無効化・緩和）＋prh（小説ごとの表記ゆれ辞書）＋ja-no-orthographic-variants＋ja-no-mixed-period（…/― 許可）＋filter-rule-comments。公式 plugin-dev。既製の小説スキルは入れず観点だけ参考（sepia・Calliope-Editor/writing-skills） |

### 構成（予定）
```
novels/WRITER.md               執筆時の CLAUDE.md 相当
novels/_shared/style-rules.md  記法・共通の校正基準
novels/<slug>/                 novel.yaml・author.md・characters.md・world.md・plot.md・lessons.md・prh.yml
                               episodes/001.md（frontmatter）・logs/001.json（採点・持ち越し理由）
.claude/agents/novel-*.md      ロール
.claude/skills/novel-new|novel-run|novel-feedback/
```

### 段階
| 段階 | 内容 |
|---|---|
| M1 | 生成し直し・要件定義（`docs/requirements.md`） |
| M2 | ダミー原稿で閲覧画面 → 上司が確認 |
| M3 | 執筆の仕組み（WRITER.md・agents・skills・textlint）。実際のお題で1話完走、利用枠の消費を記録 |
| M4 | routines 試運転 → 毎日3時に登録、`novels/**` 限定の自動マージ、`make read` |
| M5 | AWS（軌道に乗ってから上司判断） |

### 調べたこと（2027-01-01）
- routines: サブスク枠を消費（追加料金なし）、スケジュールは最短1時間ごと、既定で `claude/` ブランチへ push。実行時間の上限・サブエージェントと Web 検索の可否は公式に記載なし（研究プレビュー）
- `claude -p`: サブスクで動くが、`ANTHROPIC_API_KEY` があるとそちらが優先されて従量課金になる。背景サブエージェントは既定10分で打ち切り
- 日本語で実用に足る既製の小説スキルは無い。textlint の小説専用プリセットで保守されているものも無い

## 未決事項
- routines の実行時間の上限・サブエージェント・Web 検索の可否（M4 の試運転で確認）
- Pro で1日1話が枠に収まるか（M3 で計測）
- AWS の簡易パスワード方式と料金（M5 で公式を確認）
