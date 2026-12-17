import { memo, useMemo } from 'react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { renderMarkdown } from '@/lib/render'
import type { Card as CardData, Section } from '@/lib/types'
import { cn } from '@/lib/utils'

/** Nội dung Markdown đã render (đã làm sạch bằng DOMPurify) */
export const Markdown = memo(function Markdown({ src, className }: { src: string; className?: string }) {
  const html = useMemo(() => renderMarkdown(src), [src])
  return <div className={cn('md', className)} dangerouslySetInnerHTML={{ __html: html }} />
})

interface CardProps {
  section: Section
  card: CardData
  className?: string
  /** id phần tử trên trang, mặc định là id thẻ */
  domId?: string
}

export const CardView = memo(function CardView({ card, className, domId }: CardProps) {
  return (
    <Card id={domId ?? card.id} data-card data-spy className={cn('mb-3.5 gap-2.5 px-5 py-4 shadow-card max-sm:px-3.5', className)}>
      <h3 className="flex items-center gap-2 text-lg font-bold">
        {card.title}
      </h3>
      <Markdown src={card.body} />
    </Card>
  )
})

/** Thẻ trong mục từ điển "từ + gì?" */
export const WordCard = memo(function WordCard({ section, card, className, domId }: CardProps) {
  const cats = (card.meta['nhóm'] ?? '').split(/[,\s]+/).filter(Boolean)
  return (
    <Card
      id={domId ?? card.id}
      data-card
      className={cn('mb-2 grid gap-x-5 gap-y-1 rounded-lg px-4 py-3 shadow-none md:grid-cols-[210px_1fr] lg:scroll-mt-14', className)}
    >
      <div>
        <div className="flex flex-wrap items-center gap-1.5 text-[16.5px] font-bold">
          {card.title}
          {card.meta['nguồn'] === 'bổ sung' && (
            <Badge variant="secondary" className="bg-brand-soft text-brand-ink">
              Bổ sung
            </Badge>
          )}
        </div>
        {card.meta['nghĩa'] && <div className="text-sm text-muted-foreground">{card.meta['nghĩa']}</div>}
        <div className="mt-1 flex flex-wrap gap-1">
          {cats.map(c => (
            <Badge key={c} variant="secondary" className="font-normal text-muted-foreground">
              {section.categories?.[c] ?? c}
            </Badge>
          ))}
        </div>
      </div>
      <Markdown src={card.body} className="text-[15px]" />
    </Card>
  )
})
