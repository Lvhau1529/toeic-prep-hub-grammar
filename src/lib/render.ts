import DOMPurify from 'dompurify'
import { Marked } from 'marked'

/*
 * Chuyển Markdown của một thẻ thành HTML. Ngoài Markdown chuẩn (GFM) còn có:
 *   => [Nhãn] S + {will have + V3} + O      khối công thức, {..} được tô màu
 *   Ex: câu ví dụ                           danh sách ví dụ
 *   > [!NOTE] / > [!TIP]                    ô lưu ý / mẹo
 *   ```quiz ... ```                         câu hỏi trắc nghiệm
 *   ::: cols  ...  |||  ...  :::            hai cột
 *   [[bổ sung]] [[đã sửa: gốc]] [[chủ động]] nhãn nhỏ
 */

const md = new Marked({ gfm: true, breaks: false })

const esc = (s: string) =>
  s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

const inline = (s: string) => md.parseInline(s, { async: false }) as string
const block = (s: string) => md.parse(s, { async: false }) as string

/** Công thức: thoát HTML, {..} -> <b>..</b> */
export const formulaHtml = (s: string) => esc(s).replace(/\{(.+?)\}/g, '<b>$1</b>')

const FORMULA_RE = /^=>[ \t]*(?:\[([^\]]+)\][ \t]*)?(.*)$/
const EX_RE = /^Ex:[ \t]*(.*)$/
const ALERT_RE = /^>[ \t]*\[!(NOTE|TIP|WARNING)\][ \t]*(.*)$/i

function renderQuiz(lines: string[]): string {
  let q = ''
  let why = ''
  const opts: string[] = []
  let ans = -1
  for (const l of lines) {
    if (/^Q:/.test(l)) q = l.replace(/^Q:\s*/, '')
    else if (/^Giải thích:/i.test(l)) why = l.replace(/^Giải thích:\s*/i, '')
    else if (/^[-*][ \t]/.test(l)) {
      let o = l.replace(/^[-*][ \t]+/, '')
      if (o.startsWith('*') && !o.startsWith('**')) {
        ans = opts.length
        o = o.slice(1)
      }
      opts.push(o)
    } else if (l.trim() && !q) q = l
    else if (l.trim()) q += ' ' + l
  }
  return `<div class="quiz" data-ans="${ans}"><div class="qq">${inline(q)}</div><div class="qo">${opts
    .map((o, i) => `<button type="button" data-i="${i}"><span>${'ABCDEFGH'[i]}</span>${inline(o)}</button>`)
    .join('')}</div>${why ? `<div class="qw">${inline(why)}</div>` : ''}</div>`
}

const BADGE_CLASS = (t: string) => {
  const n = t.toLowerCase()
  if (n === 'bổ sung') return 'add'
  if (n.startsWith('đã sửa')) return 'fix'
  if (n === 'chủ động') return 'active'
  if (n === 'bị động') return 'passive'
  return ''
}

function badges(html: string): string {
  return html.replace(/\[\[(.+?)\]\]/g, (_, t: string) => {
    const cls = BADGE_CLASS(t)
    if (cls === 'fix') {
      const orig = t.replace(/^đã sửa:?\s*/i, '')
      return `<span class="badge fix" title="Ghi chú gốc: ${orig}">Đã sửa</span>`
    }
    return `<span class="badge ${cls}">${cls === 'add' ? 'Bổ sung' : t}</span>`
  })
}

/** Chuyển thân thẻ (Markdown) thành HTML chưa làm sạch */
function renderRaw(src: string): string {
  const lines = src.replace(/\r\n/g, '\n').split('\n')
  const out: string[] = []
  let buf: string[] = []
  const flush = () => {
    if (buf.join('').trim()) out.push(block(buf.join('\n')))
    buf = []
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]

    // ```quiz
    if (/^```quiz\s*$/.test(line)) {
      flush()
      const body: string[] = []
      for (i++; i < lines.length && !/^```\s*$/.test(lines[i]); i++) body.push(lines[i])
      out.push(renderQuiz(body))
      continue
    }
    // code fence khác: giữ nguyên cho marked
    if (/^```/.test(line)) {
      buf.push(line)
      for (i++; i < lines.length; i++) {
        buf.push(lines[i])
        if (/^```\s*$/.test(lines[i])) break
      }
      continue
    }
    // ::: cols
    if (/^:::[ \t]*cols\s*$/.test(line)) {
      flush()
      const parts: string[][] = [[]]
      for (i++; i < lines.length && !/^:::\s*$/.test(lines[i]); i++) {
        if (/^\|\|\|\s*$/.test(lines[i])) parts.push([])
        else parts[parts.length - 1].push(lines[i])
      }
      out.push(`<div class="cols">${parts.map(p => `<div>${renderRaw(p.join('\n'))}</div>`).join('')}</div>`)
      continue
    }
    // => công thức (gom các dòng liền nhau)
    if (FORMULA_RE.test(line)) {
      flush()
      const items: string[] = []
      for (; i < lines.length && FORMULA_RE.test(lines[i]); i++) {
        const [, label, f] = lines[i].match(FORMULA_RE)!
        items.push(`<div class="f">${label ? `<span class="fl">${esc(label)}</span>` : ''}<code>${formulaHtml(f)}</code></div>`)
      }
      i--
      out.push(`<div class="formulas">${items.join('')}</div>`)
      continue
    }
    // Ex: ví dụ
    if (EX_RE.test(line)) {
      flush()
      const items: string[] = []
      for (; i < lines.length && EX_RE.test(lines[i]); i++) items.push(`<li>${inline(lines[i].match(EX_RE)![1])}</li>`)
      i--
      out.push(`<ul class="ex">${items.join('')}</ul>`)
      continue
    }
    // > [!NOTE]
    const al = line.match(ALERT_RE)
    if (al) {
      flush()
      const body = [al[2]]
      for (i++; i < lines.length && /^>/.test(lines[i]); i++) body.push(lines[i].replace(/^>[ \t]?/, ''))
      i--
      const kind = al[1].toLowerCase()
      out.push(`<div class="callout ${kind}"><span class="ico">${kind === 'tip' ? '★' : '!'}</span><div>${block(body.join('\n'))}</div></div>`)
      continue
    }
    buf.push(line)
  }
  flush()
  return out.join('')
}

const cache = new Map<string, string>()

/** Markdown thẻ -> HTML đã làm sạch (có cache) */
export function renderMarkdown(src: string): string {
  const hit = cache.get(src)
  if (hit !== undefined) return hit
  let html = badges(renderRaw(src))
    // {..} trong `code` cũng được tô màu như công thức
    .replace(/<code>([^<]*)<\/code>/g, (_, c: string) => `<code>${c.replace(/\{(.+?)\}/g, '<b>$1</b>')}</code>`)
    .replace(/<img /g, '<img loading="lazy" data-zoom="1" ')
    .replace(/<table>/g, '<div class="tw"><table>')
    .replace(/<\/table>/g, '</table></div>')
  html = DOMPurify.sanitize(html, { ADD_ATTR: ['loading', 'title'] })
  if (cache.size > 2000) cache.clear()
  cache.set(src, html)
  return html
}

/** HTML -> văn bản thuần (để lập chỉ mục tìm kiếm) */
export function htmlToText(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}
