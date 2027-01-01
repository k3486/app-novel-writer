import { Link, useParams } from 'react-router'

import { Badge } from '@/components/ui/badge'

import { BackLink, NotFound, PageTitle } from '../common'
import { findNovel } from '../data'
import { RESULT_LABEL } from '../labels'
import type { LogResult } from '../types'

const RESULT_VARIANT: Record<LogResult, 'secondary' | 'outline' | 'destructive'> = {
  published: 'secondary',
  carried_over: 'outline',
  failed: 'destructive',
}

const DOT: Record<LogResult, string> = {
  published: 'border-primary',
  carried_over: 'border-muted-foreground',
  failed: 'border-destructive',
}

/** 公開の基準（全観点 4 以上）に届かない点数は目立たせる */
const PASS = 4

export function Logs() {
  const { slug } = useParams()
  const novel = findNovel(slug)
  if (!novel) return <NotFound what="小説" />

  const logs = [...novel.logs].reverse()

  return (
    <section>
      <BackLink to={`/novels/${novel.slug}`}>{novel.title}</BackLink>
      <PageTitle eyebrow="WRITING LOG">執筆ログ</PageTitle>
      <p className="text-muted-foreground mb-8 max-w-prose text-sm leading-7">
        観点ごとに5段階で採点し、全観点が{PASS}以上で公開します。修正は最大2回です。
      </p>
      {logs.length === 0 ? (
        <p className="text-muted-foreground border border-dashed px-6 py-12 text-center">
          ログはまだありません。
        </p>
      ) : (
        <ol className="border-border ml-1.5 space-y-8 border-l">
          {logs.map((l) => {
            const published = novel.episodes.some((e) => e.n === l.episode)
            return (
              <li key={l.episode} className="relative space-y-3 pl-6 sm:pl-8">
                <span
                  aria-hidden="true"
                  className={`bg-background absolute top-2 -left-[5px] size-2.5 rounded-full border-2 ${DOT[l.result]}`}
                />
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <h2 className="font-serif text-lg font-semibold">
                    {l.result === 'published' && published ? (
                      <Link
                        to={`/novels/${novel.slug}/episodes/${l.episode}`}
                        className="underline-offset-4 hover:underline"
                      >
                        第{l.episode}話
                      </Link>
                    ) : (
                      <>第{l.episode}話</>
                    )}
                  </h2>
                  <Badge variant={RESULT_VARIANT[l.result]}>{RESULT_LABEL[l.result]}</Badge>
                  <span className="text-muted-foreground text-xs tabular-nums">
                    {l.date} ・ 修正{l.rounds}回
                  </span>
                </div>
                {Object.keys(l.scores).length > 0 && (
                  <ul className="flex flex-wrap gap-2" aria-label="採点">
                    {Object.entries(l.scores).map(([name, score]) => (
                      <li
                        key={name}
                        className={`flex items-center gap-2 rounded-sm border px-2.5 py-1 text-sm tabular-nums ${score < PASS ? 'text-destructive border-destructive/50 font-semibold' : ''}`}
                      >
                        <span>
                          {name} {score}/5
                        </span>
                        {score < PASS && <span className="sr-only">（基準未満）</span>}
                        <span aria-hidden="true" className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((i) => (
                            <span
                              key={i}
                              className={`size-1.5 rounded-full ${i <= score ? 'bg-current' : 'bg-current/20'}`}
                            />
                          ))}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                {l.note && (
                  <p className="text-foreground/85 max-w-prose text-sm leading-7 text-pretty">
                    {l.note}
                  </p>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
