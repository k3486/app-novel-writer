import { parse as parseYaml } from 'yaml'

import type { Episode, EpisodeLog, LogResult, Material, Novel, NovelStatus } from './types'

/** 設定資料として表示するファイル（この順）。無いものは出さない */
const MATERIAL_FILES: { key: string; label: string }[] = [
  { key: 'author', label: '作風ガイド' },
  { key: 'characters', label: '登場人物' },
  { key: 'world', label: '世界観' },
  { key: 'plot', label: 'プロット・伏線' },
  { key: 'lessons', label: '次に活かすこと' },
]

const RUBY = /｜([^《》｜]+)《[^《》]+》/g

/** ルビを親文字だけにする（文字数の計算用） */
export function stripRuby(text: string): string {
  return text.replace(RUBY, '$1')
}

export function countChars(body: string): number {
  return [...stripRuby(body).replace(/\s/g, '')].length
}

function fail(path: string, reason: string): never {
  throw new Error(`${path}: ${reason}`)
}

function asString(value: unknown, path: string, field: string): string {
  if (typeof value !== 'string' || value.trim() === '')
    fail(path, `${field} が文字列ではありません`)
  return value.trim()
}

function parseEpisode(path: string, n: number, raw: string): Episode {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw)
  if (!m) fail(path, '先頭に frontmatter（--- で囲んだ title・date）がありません')
  const meta = parseYaml(m[1]) as Record<string, unknown>
  const body = m[2].trim()
  return {
    n,
    title: asString(meta?.title, path, 'title'),
    date: asString(meta?.date, path, 'date'),
    body,
    chars: countChars(body),
  }
}

const RESULTS: LogResult[] = ['published', 'carried_over', 'failed']

function parseLog(path: string, raw: string): EpisodeLog {
  let v: Record<string, unknown>
  try {
    v = JSON.parse(raw) as Record<string, unknown>
  } catch {
    return fail(path, 'JSON として読めません')
  }
  if (typeof v.episode !== 'number') fail(path, 'episode が数値ではありません')
  if (!RESULTS.includes(v.result as LogResult))
    fail(path, `result は ${RESULTS.join('/')} のいずれかです`)
  return {
    episode: v.episode,
    date: asString(v.date, path, 'date'),
    result: v.result as LogResult,
    rounds: typeof v.rounds === 'number' ? v.rounds : 0,
    scores: (v.scores ?? {}) as Record<string, number>,
    note: typeof v.note === 'string' ? v.note : '',
  }
}

function parseNovel(slug: string, files: Map<string, string>): Novel {
  const yamlPath = `novels/${slug}/novel.yaml`
  const meta = parseYaml(files.get('novel.yaml') ?? '') as Record<string, unknown>
  const status = meta?.status as NovelStatus
  if (status !== 'serializing' && status !== 'completed')
    fail(yamlPath, 'status は serializing か completed です')

  const episodes: Episode[] = []
  const logs: EpisodeLog[] = []
  for (const [rel, raw] of files) {
    const ep = /^episodes\/(\d+)\.md$/.exec(rel)
    if (ep) episodes.push(parseEpisode(`novels/${slug}/${rel}`, Number(ep[1]), raw))
    if (/^logs\/\d+\.json$/.test(rel)) logs.push(parseLog(`novels/${slug}/${rel}`, raw))
  }
  episodes.sort((a, b) => a.n - b.n)
  logs.sort((a, b) => a.episode - b.episode)

  const materials: Material[] = MATERIAL_FILES.flatMap(({ key, label }) => {
    const markdown = files.get(`${key}.md`)
    return markdown ? [{ key, label, markdown }] : []
  })

  return {
    slug,
    title: asString(meta.title, yamlPath, 'title'),
    original: asString(meta.original, yamlPath, 'original'),
    genre: typeof meta.genre === 'string' ? meta.genre : '',
    status,
    synopsis: asString(meta.synopsis, yamlPath, 'synopsis'),
    episodeLength: typeof meta.episode_length === 'string' ? meta.episode_length : '',
    episodes,
    logs,
    materials,
  }
}

/**
 * `novels/` 以下のファイル（パス → 中身）から小説の一覧を作る。
 * `novel.yaml` がないフォルダ（`_shared` など）は小説として扱わない。
 * 形式が壊れているファイルはパスつきの Error にする（ビルド・テストで気づけるように）。
 */
export function buildNovels(files: Record<string, string>): Novel[] {
  const bySlug = new Map<string, Map<string, string>>()
  for (const [path, raw] of Object.entries(files)) {
    const m = /(?:^|\/)novels\/([^/]+)\/(.+)$/.exec(path)
    if (!m || m[1].startsWith('_')) continue
    if (!bySlug.has(m[1])) bySlug.set(m[1], new Map())
    bySlug.get(m[1])!.set(m[2], raw)
  }
  return [...bySlug]
    .filter(([, f]) => f.has('novel.yaml'))
    .map(([slug, f]) => parseNovel(slug, f))
    .sort((a, b) => latestDate(b).localeCompare(latestDate(a)) || a.slug.localeCompare(b.slug))
}

/** 最新話の公開日（話がなければ空文字） */
export function latestDate(novel: Novel): string {
  return novel.episodes.at(-1)?.date ?? ''
}
