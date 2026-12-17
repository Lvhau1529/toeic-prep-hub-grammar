/** Bỏ dấu tiếng Việt, chuyển chữ thường: "Tương lai" -> "tuong lai" */
export const norm = (s: string): string =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd')

/** Như norm nhưng giữ nguyên độ dài chuỗi (để tô sáng đúng vị trí ký tự) */
export const normKeepLength = (s: string): string =>
  s
    .split('')
    .map(c => {
      const x = norm(c)
      return x.length === 1 ? x : c.toLowerCase()
    })
    .join('')

export const slugify = (s: string): string =>
  norm(s)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/**
 * Từ đệm hay gặp khi gõ câu hỏi tự nhiên, ví dụ "từ expect đằng sau cộng với gì".
 * Bị loại khỏi truy vấn, trừ khi truy vấn chỉ có những từ này.
 */
export const STOP_WORDS = new Set([
  'gi', 'la', 'cua', 'cong', 'voi', 'nao', 'dang', 'sau', 'theo', 'tu', 'the', 'hoi', 'cho', 'minh',
  'toi', 'em', 'co', 'khong', 'nhu', 'ra', 'sao', 'di', 'thi', 'cai', 'mot', 'nhung', 'gium', 'giup', 'xem',
])

/** Tách truy vấn thành các từ khoá đã chuẩn hoá */
export function queryTerms(q: string): string[] {
  const all = norm(q)
    .split(/[^a-z0-9]+/)
    .filter(t => t.length >= 2 || /\d/.test(t))
  const kept = all.filter(t => !STOP_WORDS.has(t))
  return kept.length ? kept : all
}
