export type NovelStatus = 'serializing' | 'completed'
export type LogResult = 'published' | 'carried_over' | 'failed'

export type Episode = {
  n: number
  title: string
  date: string
  body: string
  /** 空白・改行を除いた文字数（ルビは親文字だけ数える） */
  chars: number
}

export type EpisodeLog = {
  episode: number
  date: string
  result: LogResult
  rounds: number
  scores: Record<string, number>
  note: string
}

export type Material = { key: string; label: string; markdown: string }

export type Novel = {
  slug: string
  title: string
  original: string
  genre: string
  status: NovelStatus
  synopsis: string
  episodeLength: string
  episodes: Episode[]
  logs: EpisodeLog[]
  materials: Material[]
}
