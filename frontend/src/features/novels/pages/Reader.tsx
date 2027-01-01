import { ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'

import { Button } from '@/components/ui/button'

import { BackLink, NotFound } from '../common'
import { findNovel } from '../data'
import { RubyText } from '../RubyText'
import { FONT_SIZES, getFontIndex, setFontIndex, setLastRead } from '../storage'

/** 会話文・括弧で始まる段落は字下げしない（日本語の小説の慣習） */
const NO_INDENT = /^[「『（(【〈《―]/

export function Reader() {
  const { slug, n } = useParams()
  const novel = findNovel(slug)
  const num = Number(n)
  const episode = novel?.episodes.find((e) => e.n === num)
  const [fontIndex, setFont] = useState(getFontIndex)

  useEffect(() => {
    if (!novel || !episode) return
    setLastRead(novel.slug, episode.n)
    window.scrollTo(0, 0)
  }, [novel, episode])

  if (!novel) return <NotFound what="小説" />
  if (!episode) return <NotFound what="この話" />

  const idx = novel.episodes.indexOf(episode)
  const prev = novel.episodes[idx - 1]
  const next = novel.episodes[idx + 1]
  const base = `/novels/${novel.slug}`

  const changeFont = (d: number) => {
    const i = Math.min(FONT_SIZES.length - 1, Math.max(0, fontIndex + d))
    setFont(i)
    setFontIndex(i)
  }

  const paragraphs = episode.body.split(/\n{2,}/).filter((p) => p.trim() !== '')

  return (
    <article className="mx-auto max-w-2xl">
      <div className="mb-10 flex items-center justify-between gap-3 border-b pb-3">
        <BackLink to={base}>{novel.title}</BackLink>
        <fieldset className="m-0 flex min-w-0 items-center border-0 p-0">
          <legend className="sr-only">文字サイズ</legend>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => changeFont(-1)}
            disabled={fontIndex === 0}
            aria-label="文字を小さくする"
          >
            <Minus aria-hidden="true" />
          </Button>
          <span
            className="text-muted-foreground w-12 text-center text-xs tabular-nums"
            aria-live="polite"
          >
            {Math.round(FONT_SIZES[fontIndex] * 100)}%
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => changeFont(1)}
            disabled={fontIndex === FONT_SIZES.length - 1}
            aria-label="文字を大きくする"
          >
            <Plus aria-hidden="true" />
          </Button>
        </fieldset>
      </div>

      <header className="mb-12 text-center">
        <p className="text-shu text-xs font-medium tracking-[0.3em]">第{episode.n}話</p>
        <h1 className="mt-3 font-serif text-2xl leading-snug font-semibold tracking-wide text-balance sm:text-3xl">
          {episode.title}
        </h1>
        <p className="text-muted-foreground mt-4 text-xs tracking-wider tabular-nums">
          {episode.date} ・ {episode.chars.toLocaleString()}字
        </p>
      </header>

      <div
        className="font-serif leading-[2.1] tracking-[0.04em] break-words [hanging-punctuation:allow-end] [line-break:strict]"
        style={{ fontSize: `${FONT_SIZES[fontIndex]}rem` }}
        lang="ja"
      >
        {paragraphs.map((p, i) => (
          <p
            key={i}
            className={`mb-[0.7em] text-pretty whitespace-pre-line ${NO_INDENT.test(p) ? '' : 'indent-[1em]'}`}
          >
            <RubyText text={p} />
          </p>
        ))}
      </div>

      <p className="text-muted-foreground my-14 text-center tracking-[1em]" aria-hidden="true">
        ◇
      </p>

      <nav aria-label="話の移動" className="grid grid-cols-2 gap-3">
        {prev ? (
          <Button
            asChild
            variant="outline"
            className="hover:border-primary/60 h-auto min-w-0 justify-start rounded-md px-3 py-3.5"
          >
            <Link to={`${base}/episodes/${prev.n}`}>
              <ChevronLeft aria-hidden="true" />
              <span className="min-w-0 text-left">
                <span className="text-muted-foreground block text-xs">前の話</span>
                <span className="block truncate font-serif text-base">{prev.title}</span>
              </span>
            </Link>
          </Button>
        ) : (
          <span />
        )}
        {next ? (
          <Button
            asChild
            variant="outline"
            className="hover:border-primary/60 col-start-2 h-auto min-w-0 justify-end rounded-md px-3 py-3.5"
          >
            <Link to={`${base}/episodes/${next.n}`}>
              <span className="min-w-0 text-right">
                <span className="text-muted-foreground block text-xs">次の話</span>
                <span className="block truncate font-serif text-base">{next.title}</span>
              </span>
              <ChevronRight aria-hidden="true" />
            </Link>
          </Button>
        ) : (
          <p className="text-muted-foreground col-start-2 self-center text-right font-serif text-sm tracking-widest">
            {novel.status === 'completed' ? '完' : '最新話です'}
          </p>
        )}
      </nav>
      <p className="mt-6 text-center">
        <Link
          to={base}
          className="text-muted-foreground hover:text-foreground text-sm underline underline-offset-4"
        >
          目次へ戻る
        </Link>
      </p>
    </article>
  )
}
