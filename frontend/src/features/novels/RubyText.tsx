import { Fragment } from 'react'

const RUBY = /｜([^《》｜]+)《([^《》]+)》/g

/** `｜漢字《かな》` を <ruby> にして返す。ルビに未対応の環境では括弧で読める（<rp>） */
export function RubyText({ text }: { text: string }) {
  const nodes: React.ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(RUBY)) {
    if (m.index > last) nodes.push(text.slice(last, m.index))
    nodes.push(
      <ruby key={m.index}>
        {m[1]}
        <rp>（</rp>
        <rt>{m[2]}</rt>
        <rp>）</rp>
      </ruby>,
    )
    last = m.index + m[0].length
  }
  if (last < text.length) nodes.push(text.slice(last))
  return (
    <>
      {nodes.map((n, i) => (
        <Fragment key={i}>{n}</Fragment>
      ))}
    </>
  )
}
