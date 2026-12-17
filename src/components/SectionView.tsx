import { memo, useMemo } from 'react'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { norm, queryTerms } from '@/lib/normalize'
import { wordGroups } from '@/lib/groups'
import type { Card as CardData, Section } from '@/lib/types'
import { NO_FILTER, useUi } from '@/store/ui'
import { CardView, WordCard } from './CardView'

function SectionHeader({ section }: { section: Section }) {
  return (
    <div className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-2 border-b-2 pb-2">
      <h2 className="text-2xl font-bold tracking-tight">{section.title}</h2>
      <span className="text-[15px] text-muted-foreground">{section.en}</span>
      <span className="ml-auto text-xs tracking-wider text-muted-foreground uppercase">{section.group}</span>
    </div>
  )
}

function WordsBody({ section }: { section: Section }) {
  const wordFilter = useUi(s => (s.wordFilters[section.id] ?? NO_FILTER).q)
  const setWordFilter = useUi(s => s.setWordFilter)
  const terms = useMemo(() => queryTerms(wordFilter), [wordFilter])
  const hay = useMemo(() => new Map(section.cards.map(c => [c.id, norm(`${c.title} ${c.meta['nghĩa'] ?? ''} ${c.body}`)])), [section.cards])
  const match = (c: CardData) => terms.every(t => hay.get(c.id)!.includes(t))
  const groups = useMemo(() => wordGroups(section), [section])
  const shown = section.cards.filter(match).length
  // Từ thuộc nhiều nhóm hiện ở mọi nhóm; chỉ lần xuất hiện đầu giữ id gốc (để tìm kiếm nhảy tới)
  const seen = new Set<string>()

  return (
    <>
      <div className="bg-background py-2.5 lg:sticky lg:top-(--top) lg:z-[5]">
        <Input
          type="search"
          value={wordFilter}
          onChange={e => setWordFilter(section.id, { q: e.target.value })}
          placeholder="Lọc từ…"
          className="h-10 bg-card"
          aria-label="Lọc từ"
        />
        {wordFilter && (
          <div className="mt-1.5 text-[13px] text-muted-foreground">
            {shown} / {section.cards.length} mục khớp
          </div>
        )}
      </div>
      {groups.map((g, i) => {
        const cards = g.cards.filter(match)
        if (!cards.length) return null
        return (
          <Card key={g.key} id={g.anchor} data-spy className="mt-3 gap-0 py-0 shadow-card lg:scroll-mt-14">
            <h3 className="flex items-baseline gap-2 border-b px-4 py-3 text-lg font-bold">
              {i + 1}. {g.label}
              <span className="text-sm font-normal text-muted-foreground">({cards.length})</span>
            </h3>
            {cards.map(c => {
              const first = !seen.has(c.id)
              seen.add(c.id)
              return (
                <WordCard
                  key={c.id}
                  section={section}
                  card={c}
                  domId={first ? c.id : `${c.id}--${g.key}`}
                  className="mb-0 rounded-none border-0 border-b bg-transparent last:border-b-0"
                />
              )
            })}
          </Card>
        )
      })}
    </>
  )
}

export const SectionView = memo(function SectionView({ section }: { section: Section }) {
  return (
    <section id={section.id} data-section className="mt-11">
      <SectionHeader section={section} />
      {section.layout === 'words' ? (
        <WordsBody section={section} />
      ) : (
        section.cards.map(c => <CardView key={c.id} section={section} card={c} />)
      )}
    </section>
  )
})
