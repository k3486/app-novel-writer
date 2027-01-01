import { useParams } from 'react-router'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { BackLink, NotFound, PageTitle } from '../common'
import { findNovel } from '../data'
import { Markdown } from '../Markdown'

export function Materials() {
  const { slug } = useParams()
  const novel = findNovel(slug)
  if (!novel) return <NotFound what="小説" />

  return (
    <section>
      <BackLink to={`/novels/${novel.slug}`}>{novel.title}</BackLink>
      <PageTitle eyebrow="SETTINGS">設定資料</PageTitle>
      {novel.materials.length === 0 ? (
        <p className="text-muted-foreground border border-dashed px-6 py-12 text-center">
          設定資料はまだありません。
        </p>
      ) : (
        <Tabs defaultValue={novel.materials[0].key}>
          <TabsList
            variant="line"
            className="h-auto! w-full flex-wrap justify-start! gap-x-2 border-b p-0! pb-px"
          >
            {novel.materials.map((m) => (
              <TabsTrigger
                key={m.key}
                value={m.key}
                className="text-muted-foreground! data-[state=active]:text-foreground! after:bg-shu! flex-none rounded-none px-3 py-2.5 font-serif text-base after:bottom-[-1px]!"
              >
                {m.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {novel.materials.map((m) => (
            <TabsContent key={m.key} value={m.key} className="mt-8">
              <Markdown>{m.markdown}</Markdown>
            </TabsContent>
          ))}
        </Tabs>
      )}
    </section>
  )
}
