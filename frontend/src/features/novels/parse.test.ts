import { expect, test } from 'vitest'

import { novels } from './data'
import { buildNovels, countChars, stripRuby } from './parse'

const yaml = (status = 'serializing') =>
  `title: 題\noriginal: 原\ngenre: g\nstatus: ${status}\nsynopsis: あらすじ\nepisode_length: 3000字\n`
const ep = (title: string, date: string, body: string) =>
  `---\ntitle: ${title}\ndate: ${date}\n---\n${body}\n`

test('ルビは親文字だけ数え、空白と改行は数えない', () => {
  expect(stripRuby('｜静寂《せいじゃく》だけ')).toBe('静寂だけ')
  expect(countChars('｜静寂《せいじゃく》だけ\n\nあ い')).toBe(6)
})

test('話・ログ・設定資料を読み、話は番号順に並ぶ', () => {
  const [n] = buildNovels({
    '../../../../novels/a/novel.yaml': yaml(),
    '../../../../novels/a/episodes/002.md': ep('二', '2027-01-02', '本文二'),
    '../../../../novels/a/episodes/001.md': ep('一', '2027-01-01', '本文一'),
    '../../../../novels/a/logs/001.json':
      '{"episode":1,"date":"2027-01-01","result":"published","rounds":1,"scores":{"原作者":4},"note":"n"}',
    '../../../../novels/a/plot.md': '# プロット',
    '../../../../novels/a/characters.md': '# 人物',
  })
  expect(n.episodes.map((e) => [e.n, e.title, e.date])).toEqual([
    [1, '一', '2027-01-01'],
    [2, '二', '2027-01-02'],
  ])
  expect(n.logs[0]).toMatchObject({ episode: 1, result: 'published', rounds: 1 })
  expect(n.materials.map((m) => m.label)).toEqual(['登場人物', 'プロット・伏線'])
})

test('novel.yaml がないフォルダと _ で始まるフォルダは小説にしない', () => {
  const list = buildNovels({
    'novels/_shared/style-rules.md': 'x',
    'novels/draft/plot.md': 'x',
    'novels/ok/novel.yaml': yaml('completed'),
  })
  expect(list.map((n) => n.slug)).toEqual(['ok'])
})

test('最新話が新しい小説が先に並ぶ', () => {
  const list = buildNovels({
    'novels/old/novel.yaml': yaml(),
    'novels/old/episodes/001.md': ep('a', '2027-01-01', 'x'),
    'novels/new/novel.yaml': yaml(),
    'novels/new/episodes/001.md': ep('b', '2027-01-09', 'x'),
  })
  expect(list.map((n) => n.slug)).toEqual(['new', 'old'])
})

test('壊れたファイルはパスつきのエラーにする', () => {
  expect(() =>
    buildNovels({ 'novels/a/novel.yaml': yaml(), 'novels/a/episodes/001.md': '本文だけ' }),
  ).toThrow('novels/a/episodes/001.md')
  expect(() => buildNovels({ 'novels/a/novel.yaml': yaml('draft') })).toThrow('status')
  expect(() =>
    buildNovels({ 'novels/a/novel.yaml': yaml(), 'novels/a/logs/001.json': '{' }),
  ).toThrow('logs/001.json')
})

test('同梱のダミー原稿が読み込める', () => {
  const long = novels.find((n) => n.slug === 'sample-long')!
  expect(long.status).toBe('serializing')
  expect(long.episodes).toHaveLength(3)
  expect(long.logs.map((l) => l.result)).toEqual([
    'published',
    'published',
    'published',
    'carried_over',
    'failed',
  ])
  expect(novels.find((n) => n.slug === 'sample-short')!.status).toBe('completed')
})
