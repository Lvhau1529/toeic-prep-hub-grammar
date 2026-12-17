import { buildSections } from './content'

/*
 * Toàn bộ nội dung trong src/content được đóng gói lúc build.
 * Đang chạy `npm run dev` thì sửa file .md là trang tự cập nhật.
 */
const mdFiles = import.meta.glob('../content/*/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const groupFiles = import.meta.glob('../content/*/_nhom.yml', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

export const SECTIONS = buildSections(mdFiles, groupFiles)
