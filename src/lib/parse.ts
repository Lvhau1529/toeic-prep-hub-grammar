import { parse as parseYaml } from 'yaml'
import { slugify } from './normalize'
import type { Card, SectionMeta } from './types'

/** Các khoá được hiểu là "meta" khi đứng ngay dưới tiêu đề thẻ */
export const META_KEYS = ['tags', 'nghĩa', 'nhóm', 'nguồn'] as const

const FRONT_RE = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/
const HEADING_RE = /^##[ \t]+(.+?)(?:[ \t]+\{#([\w-]+)\})?[ \t]*$/
const META_RE = new RegExp(`^(${META_KEYS.join('|')}):[ \\t]*(.*)$`)

/** Lỗi nội dung: luôn kèm tên file để biết sửa ở đâu */
export class ContentError extends Error {}

/** Đọc phần frontmatter YAML ở đầu file */
export function parseFront(text: string, file = ''): { meta: SectionMeta; rest: string } {
  const m = text.match(FRONT_RE)
  if (!m) throw new ContentError(`${file}: thiếu phần đầu "---" (frontmatter)`)
  let data: Record<string, unknown>
  try {
    data = (parseYaml(m[1]) ?? {}) as Record<string, unknown>
  } catch (e) {
    throw new ContentError(`${file}: frontmatter sai cú pháp YAML – ${(e as Error).message}`)
  }
  const id = String(data.id ?? '').trim()
  const title = String(data.title ?? '').trim()
  if (!id) throw new ContentError(`${file}: thiếu "id" trong frontmatter`)
  if (!title) throw new ContentError(`${file}: thiếu "title" trong frontmatter`)
  const meta: SectionMeta = {
    id,
    title,
    en: String(data.en ?? ''),
    tags: Array.isArray(data.tags) ? data.tags.join(' ') : String(data.tags ?? ''),
  }
  if (data.layout === 'words') meta.layout = 'words'
  if (data.categories && typeof data.categories === 'object') {
    meta.categories = Object.fromEntries(Object.entries(data.categories as object).map(([k, v]) => [k, String(v)]))
  }
  return { meta, rest: text.slice(m[0].length) }
}

/** Tách phần thân file thành các khối thẻ (mỗi khối bắt đầu bằng "## "), bỏ qua "##" trong code fence */
export function splitCardBlocks(body: string): string[] {
  const lines = body.replace(/\r\n/g, '\n').split('\n')
  const blocks: string[][] = []
  let inFence = false
  for (const line of lines) {
    if (/^```/.test(line)) inFence = !inFence
    if (!inFence && /^##[ \t]/.test(line)) blocks.push([line])
    else if (blocks.length) blocks[blocks.length - 1].push(line)
    // văn bản trước thẻ đầu tiên bị bỏ qua
  }
  return blocks.map(b => b.join('\n').trim()).filter(Boolean)
}

/** Đọc một khối thẻ "## Tiêu đề {#id}\nkhoá: giá trị\n\nnội dung" */
export function parseCard(raw: string, sectionId: string): Card {
  const lines = raw.replace(/\r\n/g, '\n').split('\n')
  const h = lines[0].match(HEADING_RE)
  if (!h) throw new ContentError('Thẻ phải bắt đầu bằng dòng tiêu đề "## Tên thẻ"')
  const title = h[1].trim()
  const id = h[2] || `${sectionId}-${slugify(title)}`
  const meta: Record<string, string> = {}
  let i = 1
  for (; i < lines.length; i++) {
    const m = lines[i].match(META_RE)
    if (!m) break
    meta[m[1]] = m[2].trim()
  }
  return { id, title, meta, body: lines.slice(i).join('\n').trim() }
}

/** Đọc cả file Markdown: thông tin mục + các thẻ */
export function parseFile(file: string, text: string): SectionMeta & { cards: Card[] } {
  const { meta, rest } = parseFront(text, file)
  const seen = new Set<string>()
  const cards = splitCardBlocks(rest).map(raw => {
    let c: Card
    try {
      c = parseCard(raw, meta.id)
    } catch (e) {
      throw new ContentError(`${file}: ${(e as Error).message}`)
    }
    let id = c.id
    for (let n = 2; seen.has(id); n++) id = `${c.id}-${n}`
    seen.add(id)
    return { ...c, id }
  })
  return { ...meta, cards }
}
