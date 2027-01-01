import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

/** 設定資料用の Markdown 表示。見出し・箇条書き・表を、画面の配色に合わせて整える */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="max-w-3xl space-y-5 text-[0.95rem] leading-8">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children, ...p }) => (
            <h2
              className="border-b pb-2 font-serif text-xl font-semibold tracking-wide text-balance"
              {...p}
            >
              {children}
            </h2>
          ),
          h2: ({ children, ...p }) => (
            <h3
              className="border-shu border-l-2 pt-1 pl-3 font-serif text-lg font-semibold text-balance"
              {...p}
            >
              {children}
            </h3>
          ),
          h3: ({ children, ...p }) => (
            <h4 className="font-semibold" {...p}>
              {children}
            </h4>
          ),
          p: (p) => <p className="text-pretty" {...p} />,
          ul: (p) => <ul className="list-disc space-y-1 pl-6" {...p} />,
          ol: (p) => <ol className="list-decimal space-y-1 pl-6" {...p} />,
          strong: (p) => <strong className="font-semibold" {...p} />,
          table: (p) => (
            <div className="overflow-x-auto rounded-md border">
              <table className="w-full text-left text-sm" {...p} />
            </div>
          ),
          th: (p) => (
            <th
              className="bg-muted px-3 py-2 text-xs font-semibold tracking-wider whitespace-nowrap"
              {...p}
            />
          ),
          td: (p) => <td className="border-t px-3 py-2 align-top" {...p} />,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
