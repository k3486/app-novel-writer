import { buildNovels } from './parse'

// リポジトリ直下の novels/ をビルド時に文字列として取り込む（実行時の通信はしない）
const files = import.meta.glob('../../../../novels/**/*.{yaml,md,json}', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

export const novels = buildNovels(files)

export function findNovel(slug: string | undefined) {
  return novels.find((n) => n.slug === slug)
}
