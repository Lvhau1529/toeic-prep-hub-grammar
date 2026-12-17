import { normKeepLength } from './normalize'

/** Bọc các đoạn khớp từ khoá (không phân biệt dấu) trong <mark> */
export function highlight(root: HTMLElement, terms: string[]): void {
  const words = terms.filter(t => t.length >= 2)
  if (!words.length) return
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const nodes: Text[] = []
  while (walker.nextNode()) nodes.push(walker.currentNode as Text)

  for (const node of nodes) {
    const text = node.nodeValue ?? ''
    const n = normKeepLength(text)
    const ranges: [number, number][] = []
    for (const w of words) {
      for (let i = n.indexOf(w); i >= 0; i = n.indexOf(w, i + w.length)) ranges.push([i, i + w.length])
    }
    if (!ranges.length) continue
    ranges.sort((a, b) => a[0] - b[0])
    const merged: [number, number][] = [ranges[0]]
    for (const r of ranges.slice(1)) {
      const last = merged[merged.length - 1]
      if (r[0] <= last[1]) last[1] = Math.max(last[1], r[1])
      else merged.push(r)
    }
    const frag = document.createDocumentFragment()
    let pos = 0
    for (const [a, b] of merged) {
      if (a > pos) frag.append(text.slice(pos, a))
      const mark = document.createElement('mark')
      mark.textContent = text.slice(a, b)
      frag.append(mark)
      pos = b
    }
    if (pos < text.length) frag.append(text.slice(pos))
    node.replaceWith(frag)
  }
}
