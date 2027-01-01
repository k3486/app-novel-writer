# frontend（Vite / React 19 / TypeScript / Tailwind v4 / shadcn/ui）

## 置き場の決まり（必要になったら作る）
| 場所 | 内容 |
|---|---|
| `src/App.tsx` | ルートの画面 |
| `src/features/<機能>/` | 機能単位（画面・部品・hooks・型をまとめる） |
| `src/components/ui/` | shadcn/ui の部品（**生成物。直接の大改造はしない**） |
| `src/components/` | 複数の機能で使う自作部品 |
| `src/lib/api.ts` | API 呼び出し。**fetch はここ経由**（`apiGet` 等） |
| `src/lib/utils.ts` | `cn()` など共通関数 |

import は `@/` エイリアスを使う（例: `@/components/ui/card`）。

## 規約
- スタイルは Tailwind のクラスで書く（CSS ファイルを増やさない）。テーマ変数は `src/index.css`
- UI 部品は shadcn から追加: `cd frontend` してから `npx shadcn@latest add <name>`（`components.json` は frontend/ にある）
- 配色などのテーマ変数は `src/index.css` が正。デザインを変えるときはここから変える（部品ごとの色の上書きはしない）
- アクセシビリティは `npm run lint` の jsx-a11y で検査する（alt なしの画像、キーボードで操作できないクリック要素などはエラー）
- lint は oxlint ＋ Prettier（`npm run lint`）、型は `npm run typecheck`
- パッケージ追加は `npm install <pkg>`（lockfile もコミット）

## 画面を作る・直すときの道具（使うときだけ読み込まれる）
| 場面 | 使うもの |
|---|---|
| 見た目の方向性（配色・文字・レイアウト）を決める | `frontend-design` スキル |
| 部品を足す・組み合わせる・直す | `shadcn` スキル（`components.json` のある作業で自動）と `npx shadcn@latest add` |
| CSS・HTML・フォーム・性能・アクセシビリティの実装 | `modern-web-guidance` スキル（Web UI の作業で自動）。標準の機能で足りるものは依存を増やさない |
| 表示と操作の確認 | Playwright MCP（`make dev` 起動中に http://localhost:5173） |
| 品質の採点（アクセシビリティ・SEO・ベストプラクティス・性能） | chrome-devtools MCP（普段は止めている。下記） |
- 順序: 方向性 → 実装 → Playwright で確認 → 仕上げに採点
- chrome-devtools を使うとき: 有効化の手順は `.claude/rules/working-rules.md` の「止めている MCP の使い方」。
  `lighthouse_audit`（性能を除く採点）と `performance_start_trace`（性能）を `make dev` の画面に対して実行する。終わったら元に戻す

## テスト
- Vitest ＋ Testing Library。テストは対象の隣に `*.test.tsx`
- fetch は `vi.stubGlobal('fetch', ...)` でモックする（`src/App.test.tsx` 参照）
- 実行: ルートで `make test`（個別に回すときだけ `npm --prefix frontend test -- <対象>`）
- 画面の実際の動きは Playwright MCP で確認できる（`make dev` 起動中に http://localhost:5173）
