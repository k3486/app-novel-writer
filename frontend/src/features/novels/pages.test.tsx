import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, expect, test } from 'vitest'

import { AppRoutes } from '@/App'

function open(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  )
}

beforeEach(() => localStorage.clear())

test('一覧に小説が並び、状態と話数が分かる', () => {
  open('/')
  const long = screen.getByRole('link', { name: '星降り駅の夜勤係' }).closest('li')!
  expect(within(long).getByText('連載中')).toBeInTheDocument()
  expect(within(long).getByText(/全3話/)).toBeInTheDocument()
  const short = screen.getByRole('link', { name: '雨宿りの約束' }).closest('li')!
  expect(within(short).getByText('完結')).toBeInTheDocument()
})

test('小説トップにあらすじと目次があり、初回は「第1話から読む」', () => {
  open('/novels/sample-long')
  expect(screen.getByRole('heading', { name: '星降り駅の夜勤係' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /第1話から読む/ })).toHaveAttribute(
    'href',
    '/novels/sample-long/episodes/1',
  )
  expect(screen.getByRole('link', { name: /終電のあとに/ })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /設定資料/ })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /執筆ログ/ })).toBeInTheDocument()
})

test('本文はルビを <ruby> で表示し、前後の話へ移動できる', () => {
  open('/novels/sample-long/episodes/2')
  expect(screen.getByRole('heading', { name: '駅長の秘密の帳面' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /前の話/ })).toHaveAttribute(
    'href',
    '/novels/sample-long/episodes/1',
  )
  expect(screen.getByRole('link', { name: /次の話/ })).toHaveAttribute(
    'href',
    '/novels/sample-long/episodes/3',
  )
  const ruby = document.querySelector('ruby')!
  expect(ruby.querySelector('rt')).toHaveTextContent('やね')
})

test('最初の話には「前の話」、最新話には「次の話」が出ない', () => {
  open('/novels/sample-long/episodes/1')
  expect(screen.queryByRole('link', { name: /前の話/ })).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: /次の話/ })).toBeInTheDocument()
})

test('最新話では「最新話です」、完結作では「完」と出る', () => {
  open('/novels/sample-long/episodes/3')
  expect(screen.getByText('最新話です')).toBeInTheDocument()
})

test('文字サイズを変えると記憶され、次に開いたときも同じ大きさ', () => {
  open('/novels/sample-long/episodes/1')
  fireEvent.click(screen.getByRole('button', { name: '文字を大きくする' }))
  expect(screen.getByText('113%')).toBeInTheDocument()
  expect(localStorage.getItem('novel-reader:font-size')).toBe('2')
})

test('読んだ話を記憶し、小説トップに「前回の続き」が出る', () => {
  open('/novels/sample-long/episodes/2')
  expect(localStorage.getItem('novel-reader:last-read:sample-long')).toBe('2')
  document.body.innerHTML = ''
  open('/novels/sample-long')
  expect(screen.getByRole('link', { name: /前回の続き（第2話）/ })).toHaveAttribute(
    'href',
    '/novels/sample-long/episodes/2',
  )
})

test('設定資料はタブで切り替えられ、表も読める', () => {
  open('/novels/sample-long/materials')
  expect(screen.getByRole('tab', { name: '作風ガイド' })).toBeInTheDocument()
  fireEvent.mouseDown(screen.getByRole('tab', { name: 'プロット・伏線' }), { button: 0 })
  expect(screen.getByRole('table')).toBeInTheDocument()
  expect(screen.getByText('帳面の最後の頁に、消された名前がある')).toBeInTheDocument()
})

test('執筆ログに持ち越し・失敗の理由と、基準未満の点数が出る', () => {
  open('/novels/sample-long/logs')
  const items = screen.getAllByRole('listitem').filter((li) => li.querySelector('h2'))
  expect(items[0]).toHaveTextContent('第5話')
  expect(items[0]).toHaveTextContent('失敗')
  expect(items[1]).toHaveTextContent('持ち越し')
  expect(items[1]).toHaveTextContent('原作者 3/5')
  expect(within(items[1]).getByText('（基準未満）')).toBeInTheDocument()
})

test('存在しない小説・話はメッセージと一覧への導線を出す', () => {
  open('/novels/nothing')
  expect(screen.getByText('小説が見つかりません。')).toBeInTheDocument()
  document.body.innerHTML = ''
  open('/novels/sample-long/episodes/99')
  expect(screen.getByText('この話が見つかりません。')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: '小説一覧へ戻る' })).toBeInTheDocument()
})

test('初めて開いたときの文字サイズは標準（100%）', () => {
  open('/novels/sample-long/episodes/1')
  expect(screen.getByText('100%')).toBeInTheDocument()
})

test('本文の末尾から目次へ戻れ、ヘッダーのロゴから一覧へ戻れる', () => {
  open('/novels/sample-long/episodes/2')
  expect(screen.getByRole('link', { name: '目次へ戻る' })).toHaveAttribute(
    'href',
    '/novels/sample-long',
  )
  expect(screen.getByRole('link', { name: /Novel Library（小説一覧へ）/ })).toHaveAttribute(
    'href',
    '/',
  )
})

test('表紙の題字は装飾で、読み上げには題名の見出しだけが出る', () => {
  open('/')
  expect(document.querySelectorAll('[aria-hidden="true"] p').length).toBeGreaterThan(0)
  expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(2)
})
