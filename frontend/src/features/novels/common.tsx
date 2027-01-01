import { ChevronLeft } from 'lucide-react'
import { Link } from 'react-router'

import { cn } from '@/lib/utils'

import { STATUS_LABEL } from './labels'
import type { NovelStatus } from './types'

/** 状態は色だけに頼らず、文字と印（●／○）で示す */
export function StatusBadge({ status }: { status: NovelStatus }) {
  const serializing = status === 'serializing'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-xs font-medium tracking-wider',
        serializing ? 'border-shu/50 text-shu' : 'text-muted-foreground',
      )}
    >
      <span aria-hidden="true">{serializing ? '●' : '○'}</span>
      {STATUS_LABEL[status]}
    </span>
  )
}

export function BackLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      className="text-muted-foreground hover:text-foreground group -ml-1 inline-flex items-center gap-1 rounded-sm py-1 pr-2 text-sm transition-colors"
    >
      <ChevronLeft
        className="size-4 transition-transform group-hover:-translate-x-0.5"
        aria-hidden="true"
      />
      {children}
    </Link>
  )
}

/** ページ見出し。小さな朱の罫で、書籍の章扉のような区切りにする */
export function PageTitle({
  children,
  eyebrow,
  className,
}: {
  children: React.ReactNode
  eyebrow?: string
  className?: string
}) {
  return (
    <header className={cn('mt-4 mb-8', className)}>
      {eyebrow && <p className="text-shu mb-2 text-xs font-medium tracking-[0.2em]">{eyebrow}</p>}
      <h1 className="font-serif text-2xl leading-snug font-semibold tracking-wide text-balance sm:text-3xl">
        {children}
      </h1>
      <div className="bg-shu mt-4 h-0.5 w-10" aria-hidden="true" />
    </header>
  )
}

const HUES = [255, 25, 165, 305, 75]

function hueOf(slug: string) {
  let h = 0
  for (const c of slug) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return HUES[h % HUES.length]
}

/** 表紙風の題字。画像は使わず、CSS だけで縦書きの本に見せる（読み上げ対象外。題名は見出しにある） */
export function BookCover({
  slug,
  title,
  className,
}: {
  slug: string
  title: string
  className?: string
}) {
  const hue = hueOf(slug)
  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative aspect-5/7 shrink-0 overflow-hidden rounded-[2px_4px_4px_2px] shadow-[0_1px_2px_rgb(0_0_0/0.25),0_6px_14px_-6px_rgb(0_0_0/0.35)]',
        className,
      )}
      style={{
        containerType: 'inline-size',
        background: `oklch(0.34 0.06 ${hue})`,
        color: 'oklch(0.95 0.02 85)',
      }}
    >
      <span className="absolute inset-y-0 left-0 w-[8%] bg-black/25" />
      <span className="absolute inset-y-0 left-[8%] w-px bg-white/15" />
      <div className="absolute inset-[7%_7%_7%_15%] border border-white/30" />
      <span className="bg-shu absolute bottom-[11%] left-[21%] size-[7cqw] rounded-[1px] opacity-90" />
      <p
        className="absolute inset-[11%_12%_11%_20%] overflow-hidden font-serif font-semibold tracking-[0.06em]"
        style={{ writingMode: 'vertical-rl', fontSize: '11.5cqw', lineHeight: 1.5 }}
      >
        {title}
      </p>
    </div>
  )
}

export function NotFound({ what }: { what: string }) {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <p className="text-shu font-serif text-5xl" aria-hidden="true">
        ？
      </p>
      <p className="mt-6 font-serif text-lg">{what}が見つかりません。</p>
      <p className="text-muted-foreground mt-2 text-sm">
        移動したか、まだ公開されていない可能性があります。
      </p>
      <Link
        to="/"
        className="text-foreground hover:text-shu mt-6 inline-block underline decoration-1 underline-offset-4"
      >
        小説一覧へ戻る
      </Link>
    </div>
  )
}
