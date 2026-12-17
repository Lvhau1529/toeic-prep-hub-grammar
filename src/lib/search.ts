import MiniSearch from 'minisearch'
import { norm, queryTerms } from './normalize'
import { htmlToText, renderMarkdown } from './render'
import type { Section } from './types'

export interface SearchDoc {
  id: string
  sectionId: string
  title: string
  tags: string
  section: string
  body: string
}

export interface SearchHit {
  id: string
  sectionId: string
  score: number
  matched: number
}

export interface SearchIndex {
  search(q: string, limit?: number): { terms: string[]; hits: SearchHit[] }
  size: number
}

/** Chỉ mục: tiêu đề > từ khoá (tags, nghĩa) > tên mục > nội dung */
export function buildIndex(sections: Section[]): SearchIndex {
  const docs: SearchDoc[] = []
  for (const s of sections) {
    const section = `${s.title} ${s.en} ${s.tags}`
    for (const c of s.cards) {
      const cats = s.categories ? (c.meta['nhóm'] ?? '').split(/[,\s]+/).map(k => s.categories![k] ?? k).join(' ') : ''
      docs.push({
        id: c.id,
        sectionId: s.id,
        title: c.title,
        tags: [c.meta.tags, c.meta['nghĩa'], cats].filter(Boolean).join(' '),
        section,
        body: htmlToText(renderMarkdown(c.body)),
      })
    }
  }

  const ms = new MiniSearch<SearchDoc>({
    fields: ['title', 'tags', 'section', 'body'],
    storeFields: ['sectionId', 'title'],
    tokenize: text => text.split(/[^\p{L}\p{N}]+/u),
    processTerm: term => {
      const t = norm(term)
      return t.length >= 2 || /\d/.test(t) ? t : null
    },
  })
  ms.addAll(docs)
  const titles = new Map(docs.map(d => [d.id, { title: norm(d.title), section: norm(d.section), tags: norm(d.tags) }]))
  const wordSections = new Set(sections.filter(s => s.layout === 'words').map(s => s.id))

  return {
    size: docs.length,
    search(q, limit = 30) {
      const terms = queryTerms(q)
      if (!terms.length) return { terms, hits: [] }
      const phrase = terms.join(' ')
      // cụm đầy đủ kể cả từ đệm, vd "the number of" (phân biệt với "a number of")
      const fullPhrase = norm(q).split(/[^a-z0-9]+/).filter(Boolean).join(' ')
      // Cần khớp đủ mọi từ khi truy vấn ngắn, ~2/3 số từ khi truy vấn dài (câu hỏi tự nhiên)
      const need = terms.length <= 2 ? terms.length : Math.ceil(terms.length * 0.67)
      const raw = ms.search(phrase, {
        boost: { title: 5, tags: 3, section: 2, body: 1 },
        combineWith: 'OR',
        // gõ dở từ cuối vẫn ra: "expe" -> expect
        prefix: (t, i, all) => i === all.length - 1 && t.length >= 2,
        // chịu lỗi gõ sai: "expcet" -> expect
        fuzzy: t => (t.length >= 6 ? 0.25 : t.length >= 4 ? 0.2 : false),
        processTerm: t => t,
      })
      // Mỗi kết quả: đếm số từ khoá khớp ĐÚNG (hoặc là tiền tố của từ cuối đang gõ dở),
      // tách riêng với khớp gần đúng (fuzzy) để "expect" không kéo theo "except".
      const lastTerm = terms[terms.length - 1]
      const scored = raw.map(r => {
        const docTerms: string[] = r.terms
        const exact = terms.filter(t => docTerms.some(d => d === t || (t === lastTerm && t.length >= 2 && d.startsWith(t)))).length
        return { r, exact, matched: new Set(r.queryTerms).size }
      })
      // Có kết quả khớp đúng thì bỏ hẳn kết quả chỉ khớp gần đúng; chỉ khi gõ sai (không có gì khớp đúng) mới dùng fuzzy
      const anyExact = scored.some(x => x.exact >= need)
      const hits: SearchHit[] = []
      for (const { r, exact, matched } of scored) {
        const count = anyExact ? exact : matched
        if (count < need) continue
        const info = titles.get(r.id as string)!
        let score = r.score
        if (info.title === phrase) score *= 4 // trùng tên thẻ, vd "expect"
        else if (wordSections.has(r.sectionId) && info.title.startsWith(phrase)) score *= 2
        else if (terms.length > 1 && `${info.title} ${info.section}`.includes(phrase)) score *= 1.5
        if (fullPhrase.includes(' ') && ` ${info.title} ${info.tags} `.includes(` ${fullPhrase} `)) score *= 2
        hits.push({ id: r.id as string, sectionId: r.sectionId, score, matched: count })
      }
      hits.sort((a, b) => b.matched - a.matched || b.score - a.score)
      return { terms, hits: hits.slice(0, limit) }
    },
  }
}
