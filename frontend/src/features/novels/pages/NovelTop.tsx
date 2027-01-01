import { BookOpen, Bookmark, ClipboardList, ScrollText } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { Button } from '@/components/ui/button'

import { BackLink, BookCover, NotFound, StatusBadge } from '../common'
import { findNovel } from '../data'
import { getLastRead } from '../storage'

export function NovelTop() {
  const { slug } = useParams()
  const novel = findNovel(slug)
  if (!novel) return <NotFound what="小説" />

  const last = getLastRead(novel.slug)
  const resume = novel.episodes.find((e) => e.n === last)
  const start = resume ?? novel.episodes[0]

  return (
    <article>
      <BackLink to="/">小説一覧</BackLink>

      <div className="mt-6 flex flex-col gap-8 sm:flex-row sm:gap-10">
        <BookCover slug={novel.slug} title={novel.title} className="w-28 sm:w-48" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <StatusBadge status={novel.status} />
            {novel.genre && <span className="text-muted-foreground text-sm">{novel.genre}</span>}
          </div>
          <h1 className="mt-3 font-serif text-3xl leading-tight font-semibold tracking-wide text-balance sm:text-4xl">
            {novel.title}
          </h1>
          <p className="text-muted-foreground mt-2 text-sm leading-6">{novel.original}</p>
          <div className="bg-shu my-5 h-0.5 w-10" aria-hidden="true" />
          <p className="font-serif leading-8 text-pretty whitespace-pre-line">
            {novel.synopsis.trim()}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-x-2 gap-y-3">
            {start ? (
              <Button asChild size="lg" className="h-11 w-full px-6 text-base sm:w-auto">
                <Link to={`/novels/${novel.slug}/episodes/${start.n}`}>
                  <BookOpen aria-hidden="true" />
                  {resume ? `前回の続き（第${resume.n}話）` : '第1話から読む'}
                </Link>
              </Button>
            ) : (
              <p className="text-muted-foreground text-sm">まだ公開された話がありません。</p>
            )}
            <Button asChild variant="ghost" size="lg" className="h-11">
              <Link to={`/novels/${novel.slug}/materials`}>
                <ClipboardList aria-hidden="true" />
                設定資料
              </Link>
            </Button>
            <Button asChild variant="ghost" size="lg" className="h-11">
              <Link to={`/novels/${novel.slug}/logs`}>
                <ScrollText aria-hidden="true" />
                執筆ログ
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <section className="mt-14" aria-labelledby="toc-title">
        <h2
          id="toc-title"
          className="mb-2 flex items-baseline gap-3 border-b-2 border-current pb-2 font-serif text-xl font-semibold tracking-[0.3em]"
        >
          目次
          <span className="text-muted-foreground font-sans text-xs font-normal tracking-wider">
            全{novel.episodes.length}話
          </span>
        </h2>
        {novel.episodes.length === 0 ? (
          <p className="text-muted-foreground py-8 text-center">目次はまだありません。</p>
        ) : (
          <ol>
            {novel.episodes.map((e) => (
              <li key={e.n} className="border-b">
                <Link
                  to={`/novels/${novel.slug}/episodes/${e.n}`}
                  className="hover:bg-accent/60 group -mx-2 flex flex-wrap items-baseline gap-x-4 gap-y-1 rounded-sm px-2 py-4 transition-colors"
                >
                  <span className="text-muted-foreground w-14 shrink-0 font-serif text-sm tabular-nums">
                    第{e.n}話
                  </span>
                  <span className="group-hover:text-shu min-w-0 flex-1 font-serif text-lg leading-snug">
                    {e.title}
                  </span>
                  {e.n === last && (
                    <span className="text-shu inline-flex items-center gap-1 text-xs font-medium">
                      <Bookmark className="size-3.5" aria-hidden="true" />
                      前回ここまで
                    </span>
                  )}
                  <span className="text-muted-foreground w-full pl-[4.5rem] text-xs tabular-nums sm:w-auto sm:pl-0">
                    {e.date} ・ {e.chars.toLocaleString()}字
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>
    </article>
  )
}
