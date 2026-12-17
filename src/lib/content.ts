import { parse as parseYaml } from 'yaml'
import { ContentError, parseFile } from './parse'
import type { Section } from './types'

/*
 * Cấu trúc thư mục nội dung = cấu trúc menu:
 *
 *   src/content/
 *     03-cac-thi/                 <- một nhóm trên menu (số đầu = thứ tự)
 *       _nhom.yml                 <- tên nhóm + icon
 *       01-hien-tai-don.md        <- một mục trên menu (số đầu = thứ tự trong nhóm)
 *       09-tuong-lai-hoan-thanh.md
 */

/** Bỏ số thứ tự đầu tên: "03-cac-thi" -> "cac-thi" */
const stripOrder = (name: string) => name.replace(/^\d+[-_ ]*/, '')

/**
 * Dựng danh sách mục từ các file. Khoá của hai object là đường dẫn có dạng ".../<thư mục nhóm>/<file>".
 * Lỗi nội dung (thiếu id, YAML sai, id trùng…) ném ContentError kèm tên file.
 */
export function buildSections(mdFiles: Record<string, string>, groupFiles: Record<string, string>): Section[] {
  const groups = new Map<string, { title: string; icon: string }>()
  for (const [path, text] of Object.entries(groupFiles)) {
    const dir = path.split('/').at(-2)!
    let data: Record<string, unknown>
    try {
      data = (parseYaml(text) ?? {}) as Record<string, unknown>
    } catch (e) {
      throw new ContentError(`${dir}/_nhom.yml: sai cú pháp YAML – ${(e as Error).message}`)
    }
    groups.set(dir, { title: String(data.title ?? stripOrder(dir)), icon: String(data.icon ?? '') })
  }

  const sections: Section[] = []
  // Sắp theo đường dẫn: thư mục "01-…" trước "02-…", file "01-…" trước "02-…"
  for (const path of Object.keys(mdFiles).sort()) {
    const parts = path.split('/')
    const dir = parts.at(-2)!
    const file = `${dir}/${parts.at(-1)}`
    const group = groups.get(dir) ?? { title: stripOrder(dir), icon: '' }
    sections.push({ ...parseFile(file, mdFiles[path]), path: file, group: group.title, groupIcon: group.icon })
  }

  // id phải duy nhất trên toàn trang (dùng cho link #id và tìm kiếm)
  const owner = new Map<string, string>()
  for (const s of sections) {
    for (const id of [s.id, ...s.cards.map(c => c.id)]) {
      const prev = owner.get(id)
      if (prev) throw new ContentError(`id "${id}" bị trùng: ${prev} và ${s.path}`)
      owner.set(id, s.path)
    }
  }
  return sections
}
