import { CornerDownLeft } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { highlight } from '@/lib/highlight'
import { goTo } from '@/lib/nav'
import type { SearchHit } from '@/lib/search'
import type { Card, Section } from '@/lib/types'
import { cn } from '@/lib/utils'
import { useSidebar } from '@/components/ui/sidebar'
import { useUi } from '@/store/ui'
import { CardView, WordCard } from './CardView'

export interface Lookup {
  card: Card
  section: Section
}

export function SearchResults({ query, terms, hits, lookup }: { query: string; terms: string[]; hits: SearchHit[]; lookup: Map<string, Lookup> }) {
  const { selected, setSelected } = useUi()
  const box = useRef<HTMLDivElement>(null)
  const { state } = useSidebar()

  // Tô sáng từ khoá sau mỗi lần vẽ kết quả
  useLayoutEffect(() => {
    const list = box.current?.querySelector<HTMLElement>('[data-results]')
    if (list) highlight(list, terms)
  }, [hits, terms])

  useEffect(() => {
    box.current?.querySelector(`[data-i="${selected}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [selected])

  useEffect(() => {
    box.current?.scrollTo({ top: 0 })
  }, [query])

  return (
    <div
      ref={box}
      className={cn('fixed top-(--top) right-0 bottom-0 left-0 z-25 overflow-y-auto bg-background px-8 pt-4.5 pb-16 max-md:px-3', state === 'expanded' && 'md:left-(--sidebar-width)')}
      aria-live="polite"
    >
      <div className="mx-auto max-w-[1040px]">
        {!hits.length ? (
          <div className="py-12 text-center text-muted-foreground">
            Không tìm thấy “<b>{query}</b>”. Thử từ khác, bỏ bớt từ, hoặc gõ viết tắt (htd, tlht, mdqh…).
          </div>
        ) : (
          <>
            <div className="mb-2.5 flex flex-wrap items-center gap-3 text-[13.5px] text-muted-foreground">
              <span>{hits.length} kết quả</span>
              <span className="flex items-center gap-1">
                <Kbd>↑</Kbd>
                <Kbd>↓</Kbd> chọn · <Kbd>Enter</Kbd> mở trong bài · <Kbd>Esc</Kbd> đóng
              </span>
            </div>
            <div data-results key={query}>
              {hits.map((h, i) => {
                const hit = lookup.get(h.id)
                if (!hit) return null
                const sel = i === selected
                const View = hit.section.layout === 'words' ? WordCard : CardView
                return (
                  <div
                    key={h.id}
                    data-i={i}
                    onClick={e => {
                      if (!sel && !(e.target as HTMLElement).closest('button,a,img')) setSelected(i)
                    }}
                    className={cn('relative mb-3 rounded-xl border-[1.5px] bg-card shadow-card', sel ? 'border-primary' : 'cursor-pointer border-border')}
                  >
                    <div className="flex items-center gap-2.5 px-4.5 pt-3">
                      <div className="text-[12.5px] text-muted-foreground">
                        {hit.section.group} › {hit.section.title}
                      </div>
                      <Button variant="outline" size="xs" className="ml-auto" onClick={() => goTo(h.id)}>
                        Mở trong bài <CornerDownLeft />
                      </Button>
                    </div>
                    {/* Dùng lại thẻ thật, bỏ viền / id để không trùng với nội dung chính */}
                    <div className={cn(!sel && 'res-clip')}>
                      <View
                        section={hit.section}
                        card={{ ...hit.card, id: `r-${hit.card.id}` }}
                        className="m-0 border-0 bg-transparent shadow-none"
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
