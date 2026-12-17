import { describe, expect, it } from 'vitest'
import { buildSections } from './content'
import { ContentError, parseFile } from './parse'

const FILE = `---
id: tlht
title: Tương lai hoàn thành
en: Future Perfect
tags: tlht future perfect
---

## Công thức {#tlht-cong-thuc}
tags: form

=> [Chủ động] S + {will have + V3} + O

## Dấu hiệu nhận biết
- by the time + HTĐ

\`\`\`md
## không phải thẻ
\`\`\`
`

describe('parseFile', () => {
  it('đọc frontmatter và các thẻ', () => {
    const s = parseFile('03-cac-thi/09-tlht.md', FILE)
    expect(s).toMatchObject({ id: 'tlht', title: 'Tương lai hoàn thành', en: 'Future Perfect' })
    expect(s.cards.map(c => c.id)).toEqual(['tlht-cong-thuc', 'tlht-dau-hieu-nhan-biet'])
    expect(s.cards[0].meta.tags).toBe('form')
    expect(s.cards[0].body).toBe('=> [Chủ động] S + {will have + V3} + O')
    // "## " trong code fence không tạo thẻ mới
    expect(s.cards[1].body).toContain('## không phải thẻ')
  })

  it('báo lỗi kèm tên file khi thiếu frontmatter hoặc id', () => {
    expect(() => parseFile('x.md', '## a')).toThrow(ContentError)
    expect(() => parseFile('x.md', '---\ntitle: A\n---\n')).toThrow(/x\.md: thiếu "id"/)
  })

  it('id thẻ trùng trong cùng file được đánh số', () => {
    const s = parseFile('a.md', '---\nid: a\ntitle: A\n---\n## X\n1\n## X\n2')
    expect(s.cards.map(c => c.id)).toEqual(['a-x', 'a-x-2'])
  })
})

describe('buildSections', () => {
  const groups = {
    '../content/02-tu-loai/_nhom.yml': 'title: Từ loại\nicon: shapes',
    '../content/01-tra-nhanh/_nhom.yml': 'title: Tra nhanh\nicon: zap',
  }
  const md = {
    '../content/02-tu-loai/02-tinh-tu.md': '---\nid: tinh-tu\ntitle: Tính từ\n---\n## A\nx',
    '../content/02-tu-loai/01-danh-tu.md': '---\nid: danh-tu\ntitle: Danh từ\n---\n## B\ny',
    '../content/01-tra-nhanh/01-bang.md': '---\nid: bang\ntitle: Bảng\n---\n## C\nz',
  }

  it('thứ tự theo số đầu tên thư mục / tên file, nhóm lấy từ _nhom.yml', () => {
    const s = buildSections(md, groups)
    expect(s.map(x => [x.group, x.title, x.groupIcon])).toEqual([
      ['Tra nhanh', 'Bảng', 'zap'],
      ['Từ loại', 'Danh từ', 'shapes'],
      ['Từ loại', 'Tính từ', 'shapes'],
    ])
    expect(s[1].path).toBe('02-tu-loai/01-danh-tu.md')
  })

  it('thư mục thiếu _nhom.yml thì lấy tên thư mục làm tên nhóm', () => {
    const s = buildSections({ '../content/09-ghi-chu/01-a.md': '---\nid: a\ntitle: A\n---\n## T\n.' }, {})
    expect(s[0].group).toBe('ghi-chu')
  })

  it('báo lỗi khi id bị trùng giữa hai file', () => {
    const dup = { ...md, '../content/02-tu-loai/03-trung.md': '---\nid: danh-tu\ntitle: Trùng\n---\n## D\n.' }
    expect(() => buildSections(dup, groups)).toThrow(/id "danh-tu" bị trùng/)
  })
})
