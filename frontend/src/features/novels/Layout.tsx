import { Link, Outlet } from 'react-router'

export function Layout() {
  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#main"
        className="bg-background fixed top-2 left-2 z-50 -translate-y-16 rounded-sm border px-3 py-2 text-sm focus:translate-y-0"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
      >
        本文へ移動
      </a>
      <header className="border-b">
        <div className="mx-auto flex max-w-4xl items-center px-4 py-5 sm:px-6">
          <Link
            to="/"
            className="font-serif text-lg font-semibold tracking-[0.22em] uppercase"
            aria-label="Novel Library（小説一覧へ）"
          >
            Novel Library
          </Link>
        </div>
      </header>
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 outline-none sm:px-6 sm:py-12"
      >
        <Outlet />
      </main>
      <footer className="border-t">
        <p className="text-muted-foreground mx-auto max-w-4xl px-4 py-6 text-xs tracking-wider sm:px-6">
          Claude が書いた二次創作小説を収めています。
        </p>
      </footer>
    </div>
  )
}
