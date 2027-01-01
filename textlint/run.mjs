#!/usr/bin/env node
// 使い方: node textlint/run.mjs <slug> [ファイル...]
//   ファイルを省略すると novels/<slug>/episodes/*.md と drafts/*.md を対象にする。
// prh は設定ごとに辞書を固定するため、共通辞書＋小説ごとの辞書を合わせた設定を一時ファイルに作って textlint を呼ぶ。
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const [slug, ...files] = process.argv.slice(2)

if (!slug || !/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
  console.error('使い方: node textlint/run.mjs <slug> [ファイル...]')
  process.exit(2)
}
const novelDir = path.join(root, 'novels', slug)
if (!existsSync(novelDir)) {
  console.error(`novels/${slug}/ がありません`)
  process.exit(2)
}

const mdIn = (dir) =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => f.endsWith('.md'))
        .sort()
        .map((f) => path.join(dir, f))
    : []
const targets = files.length
  ? files.map((f) => path.resolve(f))
  : [...mdIn(path.join(novelDir, 'episodes')), ...mdIn(path.join(novelDir, 'drafts'))]
if (targets.length === 0) {
  console.log('対象のファイルがありません')
  process.exit(0)
}

const rulePaths = [path.join(root, 'novels/_shared/prh.yml')]
const own = path.join(novelDir, 'prh.yml')
if (existsSync(own)) rulePaths.push(own)

const config = {
  filters: { comments: true },
  rules: {
    'preset-japanese': {
      // 小説向けの緩和: 会話文で敬体・常体や口語（ら抜き等）が混ざるのは普通なので外す。
      // 読点・文長は地の文のリズムに合わせて緩める
      'no-mix-dearu-desumasu': false,
      'no-dropping-the-ra': false,
      'max-ten': { max: 5 },
      'sentence-length': { max: 140 },
    },
    'ja-no-orthographic-variants': true,
    // 段落の終わりが会話の「」・三点リーダー・ダッシュでも許す
    'ja-no-mixed-period': { periodMarks: ['。', '.'], allowPeriodMarks: ['……', '――'], forceAppendPeriod: false },
    prh: { rulePaths },
  },
}

const dir = mkdtempSync(path.join(tmpdir(), 'novel-textlint-'))
const configPath = path.join(dir, 'textlintrc.json')
writeFileSync(configPath, JSON.stringify(config))
try {
  const bin = path.join(here, 'node_modules/.bin/textlint')
  if (!existsSync(bin)) {
    console.error('textlint が入っていません。make setup-novel を実行してください')
    process.exit(2)
  }
  const r = spawnSync(bin, ['--config', configPath, ...targets], { stdio: 'inherit', cwd: here })
  process.exit(r.status ?? 1)
} finally {
  rmSync(dir, { recursive: true, force: true })
}
