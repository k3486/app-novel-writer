import { HashRouter, Route, Routes } from 'react-router'

import { Layout } from '@/features/novels/Layout'
import { NotFound } from '@/features/novels/common'
import { Logs } from '@/features/novels/pages/Logs'
import { Materials } from '@/features/novels/pages/Materials'
import { NovelList } from '@/features/novels/pages/NovelList'
import { NovelTop } from '@/features/novels/pages/NovelTop'
import { Reader } from '@/features/novels/pages/Reader'

/** 画面の対応表（パスは docs/spec.md にも書く）。テストでは MemoryRouter の中に置く */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<NovelList />} />
        <Route path="novels/:slug" element={<NovelTop />} />
        <Route path="novels/:slug/episodes/:n" element={<Reader />} />
        <Route path="novels/:slug/materials" element={<Materials />} />
        <Route path="novels/:slug/logs" element={<Logs />} />
        <Route path="*" element={<NotFound what="ページ" />} />
      </Route>
    </Routes>
  )
}

// 静的ファイルだけで配備できるよう、ハッシュ方式（#/...）のルーティングにする
export default function App() {
  return (
    <HashRouter>
      <AppRoutes />
    </HashRouter>
  )
}
