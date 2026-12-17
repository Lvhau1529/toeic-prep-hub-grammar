import type { Card, Section } from './types'

/** Gom các mục theo nhóm, giữ thứ tự theo "order" của mục đầu tiên trong nhóm */
export function groupSections(sections: Section[]): [string, Section[]][] {
  const map = new Map<string, Section[]>()
  for (const s of sections) {
    if (!map.has(s.group)) map.set(s.group, [])
    map.get(s.group)!.push(s)
  }
  return [...map.entries()]
}

export interface WordGroup {
  /** mã nhóm trong frontmatter "categories" */
  key: string
  label: string
  /** id phần tử nhóm trên trang, dùng cho menu con: "cum-tu--vp" */
  anchor: string
  cards: Card[]
}

export const cardCategories = (c: Card) => (c.meta['nhóm'] ?? '').split(/[,\s]+/).filter(Boolean)

/**
 * Chia mục dạng từ điển thành các nhóm theo thứ tự "categories" (như tài liệu gốc).
 * Một từ thuộc nhiều nhóm thì hiện ở mọi nhóm đó. Từ chưa gán nhóm hợp lệ vào nhóm "Khác".
 */
export function wordGroups(section: Section): WordGroup[] {
  const cats = Object.entries(section.categories ?? {})
  const known = new Set(cats.map(([k]) => k))
  const groups = cats.map(([key, label]) => ({
    key,
    label,
    anchor: `${section.id}--${key}`,
    cards: section.cards.filter(c => cardCategories(c).includes(key)),
  }))
  const other = section.cards.filter(c => !cardCategories(c).some(k => known.has(k)))
  if (other.length) groups.push({ key: 'khac', label: 'Khác', anchor: `${section.id}--khac`, cards: other })
  return groups.filter(g => g.cards.length)
}
