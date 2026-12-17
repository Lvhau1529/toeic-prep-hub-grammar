import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Kbd } from '@/components/ui/kbd'
import { groupSections } from '@/lib/groups'
import type { Section } from '@/lib/types'
import { useUi } from '@/store/ui'

const QUICK = [
  'công thức tương lai hoàn thành',
  'expect',
  'bị động',
  'by the time',
  'although despite',
  'which where',
  'so sánh nhất',
  'câu điều kiện loại 2',
  'suggest',
  'đuôi danh từ',
  'the number of',
  'rút gọn mệnh đề',
]

export function Home({ sections }: { sections: Section[] }) {
  const setQuery = useUi(s => s.setQuery)
  return (
    <section id="home">
      <h1 className="mb-1.5 text-[26px] font-bold tracking-tight">Tra cứu ngữ pháp TOEIC</h1>
      <p className="mb-3.5 text-muted-foreground">
        Gõ vào ô tìm kiếm, không cần dấu, viết tắt hay gõ sai chút cũng được (<b>tlht</b>, <b>htd</b>, <b>mdqh</b>, <b>expcet</b>). Nhấn <Kbd>/</Kbd> hoặc{' '}
        <Kbd>Ctrl K</Kbd> để tìm, <Kbd>↑</Kbd> <Kbd>↓</Kbd> chọn, <Kbd>Enter</Kbd> mở trong bài, <Kbd>Esc</Kbd> xoá.
      </p>
      <div className="flex flex-wrap gap-2">
        {QUICK.map(q => (
          <Button key={q} variant="outline" size="sm" className="rounded-full" onClick={() => setQuery(q)}>
            {q}
          </Button>
        ))}
      </div>
      <div className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-3">
        {groupSections(sections).map(([group, items]) => (
          <Card key={group} className="gap-2 py-3.5 shadow-card">
            <CardHeader className="px-4">
              <CardTitle className="text-xs tracking-wider text-muted-foreground uppercase">{group}</CardTitle>
            </CardHeader>
            <CardContent className="px-4">
              {items.map(s => (
                <a key={s.id} href={`#${s.id}`} className="my-0.5 mr-2.5 inline-block font-semibold text-brand-ink hover:underline">
                  {s.title.replace(/ \(.*\)$/, '')}
                </a>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}
