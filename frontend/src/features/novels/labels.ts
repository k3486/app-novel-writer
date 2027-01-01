import type { LogResult, NovelStatus } from './types'

export const STATUS_LABEL: Record<NovelStatus, string> = {
  serializing: '連載中',
  completed: '完結',
}
export const RESULT_LABEL: Record<LogResult, string> = {
  published: '公開',
  carried_over: '持ち越し',
  failed: '失敗',
}
