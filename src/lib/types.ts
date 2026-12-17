/** Phần đầu file (frontmatter) của một mục kiến thức */
export interface SectionMeta {
  id: string
  title: string
  en: string
  tags: string
  /** 'words' = hiển thị dạng từ điển, chia theo nhóm trong "categories" */
  layout?: 'words'
  /** Chỉ dùng cho layout words: mã nhóm -> tên nhóm (thứ tự = thứ tự hiển thị) */
  categories?: Record<string, string>
}

/** Một thẻ kiến thức = một khối bắt đầu bằng "## Tiêu đề" */
export interface Card {
  id: string
  title: string
  /** Các dòng "khoá: giá trị" ngay dưới tiêu đề (tags, nghĩa, nhóm, nguồn) */
  meta: Record<string, string>
  /** Nội dung Markdown (không gồm tiêu đề và dòng meta) */
  body: string
}

/** Một mục trên menu = một file .md */
export interface Section extends SectionMeta {
  /** Đường dẫn trong src/content, vd "03-cac-thi/09-tuong-lai-hoan-thanh.md" */
  path: string
  /** Tên nhóm trên menu (lấy từ _nhom.yml của thư mục) */
  group: string
  /** Tên icon của nhóm (lấy từ _nhom.yml) */
  groupIcon: string
  cards: Card[]
}
