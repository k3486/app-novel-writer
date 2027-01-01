import { Link } from 'react-router'

import { BookCover, PageTitle, StatusBadge } from '../common'
import { novels } from '../data'
import { latestDate } from '../parse'

export function NovelList() {
  return (
    <section aria-labelledby="list-title">
      <PageTitle eyebrow="LIBRARY">
        <span id="list-title">小説一覧</span>
      </PageTitle>
      {novels.length === 0 ? (
        <p className="text-muted-foreground border border-dashed px-6 py-12 text-center">
          まだ小説がありません。
        </p>
      ) : (
        <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {novels.map((n) => (
            <li
              key={n.slug}
              className="group hover:bg-accent/60 has-[a:focus-visible]:outline-ring relative flex gap-5 rounded-md border p-4 transition-colors has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2"
            >
              <BookCover
                slug={n.slug}
                title={n.title}
                className="w-28 transition-transform group-hover:-translate-y-0.5"
              />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <StatusBadge status={n.status} />
                  {n.genre && <span className="text-muted-foreground text-xs">{n.genre}</span>}
                </div>
                <h2 className="font-serif text-lg leading-snug font-semibold text-balance">
                  <Link
                    to={`/novels/${n.slug}`}
                    className="group-hover:text-shu after:absolute after:inset-0 focus-visible:outline-none"
                  >
                    {n.title}
                  </Link>
                </h2>
                <p className="text-muted-foreground text-sm leading-6 text-pretty">{n.original}</p>
                <p className="text-muted-foreground mt-auto text-xs tracking-wide">
                  全{n.episodes.length}話{latestDate(n) && ` ・ 最新話 ${latestDate(n)}`}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
