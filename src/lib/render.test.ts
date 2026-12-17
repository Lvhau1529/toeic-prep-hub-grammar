import { describe, expect, it } from 'vitest'
import { renderMarkdown } from './render'

describe('renderMarkdown', () => {
  it('công thức: nhãn + phần tô màu', () => {
    const h = renderMarkdown('=> [Chủ động] S + {will have + V3} + O\n=> S + will have + {been + V3}')
    expect(h).toContain('<span class="fl">Chủ động</span>')
    expect(h).toContain('<b>will have + V3</b>')
    expect(h.match(/class="f"/g)).toHaveLength(2)
  })

  it('ví dụ, lưu ý, nhãn', () => {
    const h = renderMarkdown('Ex: I **will have gone** out.\n\n> [!NOTE]\n> Không dùng *will*.\n\n-al [[bổ sung]] [[đã sửa: approval]]')
    expect(h).toContain('<ul class="ex"><li>I <strong>will have gone</strong> out.</li></ul>')
    expect(h).toContain('class="callout note"')
    expect(h).toContain('class="badge add"')
    expect(h).toContain('title="Ghi chú gốc: approval"')
  })

  it('bài tập trắc nghiệm', () => {
    const h = renderMarkdown('```quiz\nQ: Vote on the ___.\n- propose\n- *proposal\nGiải thích: sau the cần N\n```')
    expect(h).toContain('data-ans="1"')
    expect(h.match(/<button/g)).toHaveLength(2)
    expect(h).toContain('class="qw"')
  })

  it('bảng, hai cột, làm sạch HTML nguy hiểm', () => {
    const h = renderMarkdown('| A | B |\n| --- | --- |\n| `S + {V}` | 2 |\n\n::: cols\nTrái\n|||\nPhải\n:::\n\n<img src=x onerror=alert(1)>')
    expect(h).toContain('<div class="tw"><table>')
    expect(h).toContain('<code>S + <b>V</b></code>')
    expect(h).toContain('<div class="cols"><div><p>Trái</p>')
    expect(h).not.toContain('onerror')
  })
})
