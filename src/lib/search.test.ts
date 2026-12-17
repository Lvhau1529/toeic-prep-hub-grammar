import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { buildSections } from './content'
import { wordGroups } from './groups'
import { buildIndex } from './search'

// Đọc nội dung thật trong src/content (giống import.meta.glob lúc chạy web)
const root = join(__dirname, '../content')
function readContent() {
  const md: Record<string, string> = {}
  const groups: Record<string, string> = {}
  for (const dir of readdirSync(root, { withFileTypes: true }).filter(d => d.isDirectory())) {
    for (const f of readdirSync(join(root, dir.name))) {
      const text = readFileSync(join(root, dir.name, f), 'utf8')
      if (f.endsWith('.md')) md[`../content/${dir.name}/${f}`] = text
      else if (f === '_nhom.yml') groups[`../content/${dir.name}/${f}`] = text
    }
  }
  return { md, groups }
}
const { md, groups } = readContent()
const sections = buildSections(md, groups)
const index = buildIndex(sections)
const top = (q: string) => index.search(q).hits[0]?.id

describe('tìm kiếm trên nội dung thật', () => {
  it('mỗi thư mục nhóm đều có _nhom.yml, menu đúng 7 nhóm theo thứ tự', () => {
    const dirs = new Set(Object.keys(md).map(p => p.split('/').at(-2)))
    const withYml = new Set(Object.keys(groups).map(p => p.split('/').at(-2)))
    expect([...dirs].filter(d => !withYml.has(d))).toEqual([])
    expect([...new Set(sections.map(s => s.group))]).toEqual([
      'Tra nhanh', 'Từ loại', 'Các thì', 'Cấu trúc câu', 'Mệnh đề & liên từ', 'Từ vựng & cấu trúc', 'Listening',
    ])
  })

  it('mọi file nội dung đều đọc được', () => {
    expect(sections.length).toBeGreaterThan(20)
    expect(index.size).toBeGreaterThan(200)
  })

  it.each([
    ['công thức tương lai hoàn thành', 'tlht-cong-thuc'],
    ['cong thuc tuong lai hoan thanh', 'tlht-cong-thuc'],
    ['từ expect đằng sau cộng với gì', 'w-expect'],
    ['expect', 'w-expect'],
    ['expe', 'w-expect'],
    ['expcet', 'w-expect'], // gõ sai
    ['suggest', 'w-suggest'],
    ['dấu hiệu htht', 'htht-dau-hieu'],
    ['so sánh nhất', 'ss-nhat'],
    ['câu điều kiện loại 2', 'dk-2'],
    ['the number of', 'hoa-hop-so-it'],
    ['which where', 'trang-tu-quan-he'],
    ['đuôi danh từ', 'danh-tu-hau-to'],
    ['comply with', 'w-comply-with'],
    ['eligible', 'w-eligible'],
  ])('"%s" -> %s', (q, id) => {
    expect(top(q)).toBe(id)
  })

  it('"cụm từ thông dụng" ra mục Cụm từ thông dụng', () => {
    const hits = index.search('cụm từ thông dụng').hits
    expect(hits.length).toBeGreaterThan(0)
    expect(hits.slice(0, 5).every(h => h.sectionId === 'cum-tu')).toBe(true)
  })

  it('mục Cụm từ thông dụng có đủ 32 cụm của ghi chú, chia đúng 5 nhóm', () => {
    const s = sections.find(x => x.id === 'cum-tu')!
    expect(s.cards).toHaveLength(32)
    const groups = new Set(s.cards.map(c => c.meta['nhóm']))
    expect([...groups].sort()).toEqual(['ap', 'chunk', 'np', 'ph', 'vp'])
    // không còn trùng với mục Từ + gì?
    const dict = sections.find(x => x.id === 'tu-dien')!
    expect(dict.cards.filter(c => s.cards.some(x => x.id === c.id))).toEqual([])
  })

  it('Cụm từ thông dụng chia nhóm theo đúng thứ tự tài liệu gốc', () => {
    const groups = wordGroups(sections.find(x => x.id === 'cum-tu')!)
    expect(groups.map(g => [g.label, g.cards.length])).toEqual([
      ['Động từ + giới từ', 12],
      ['Tính từ + giới từ', 6],
      ['Danh từ + giới từ', 4],
      ['Cụm diễn đạt', 7],
      ['Chunk (cụm từ)', 3],
    ])
    expect(groups[0].cards[0].title).toBe('comply with')
    expect(groups[0].anchor).toBe('cum-tu--vp')
  })

  it('từ thuộc nhiều nhóm hiện ở mọi nhóm, không từ nào bị sót', () => {
    const dict = sections.find(x => x.id === 'tu-dien')!
    const groups = wordGroups(dict)
    const ids = new Set(groups.flatMap(g => g.cards.map(c => c.id)))
    expect(ids.size).toBe(dict.cards.length)
    const expectIn = groups.filter(g => g.cards.some(c => c.id === 'w-expect')).map(g => g.key)
    expect(expectIn).toEqual(['tov', 'otov'])
  })

  it('khớp đúng thì không kéo theo từ gần giống (expect ≠ except)', () => {
    const ids = index.search('expect').hits.map(h => h.id)
    expect(ids[0]).toBe('w-expect')
    expect(ids).not.toContain('lien-tu-khac')
    // gõ sai thật thì vẫn dùng khớp gần đúng
    expect(index.search('expcet').hits[0]?.id).toBe('w-expect')
    expect(index.search('excpet').hits.map(h => h.id)).toContain('lien-tu-khac')
  })

  it('truy vấn rỗng / toàn từ đệm không lỗi', () => {
    expect(index.search('').hits).toEqual([])
    expect(index.search('   ').hits).toEqual([])
  })
})
