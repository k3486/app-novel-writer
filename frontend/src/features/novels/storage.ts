// 続き位置と文字サイズは閲覧者のブラウザ（localStorage）にだけ保存する。
// 使えない環境（プライベートモード等）でも画面は動かす。

function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // 保存できなくても読むことはできる
  }
}

export const FONT_SIZES = [0.9, 1, 1.125, 1.25, 1.5] as const
const FONT_KEY = 'novel-reader:font-size'
const DEFAULT_FONT_INDEX = 1

export function getFontIndex(): number {
  const raw = read(FONT_KEY)
  const v = raw === null ? NaN : Number(raw)
  return Number.isInteger(v) && v >= 0 && v < FONT_SIZES.length ? v : DEFAULT_FONT_INDEX
}

export function setFontIndex(i: number) {
  write(FONT_KEY, String(i))
}

const lastKey = (slug: string) => `novel-reader:last-read:${slug}`

export function getLastRead(slug: string): number | null {
  const v = Number(read(lastKey(slug)))
  return Number.isInteger(v) && v > 0 ? v : null
}

export function setLastRead(slug: string, n: number) {
  write(lastKey(slug), String(n))
}
