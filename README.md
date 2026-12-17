# TOEIC Grammar – Tra cứu nhanh

Web tra cứu ngữ pháp TOEIC, chỉ chạy front-end (không backend). Gõ là ra công thức, cấu trúc "từ + gì?", ví dụ và bài tập.

## Chạy trên máy

```bash
npm install
npm run dev        # http://localhost:5173 – sửa file nội dung là trang tự cập nhật
npm test           # kiểm tra nội dung + tìm kiếm
npm run build      # build ra thư mục dist/
```

## Deploy lên Vercel

1. Đẩy thư mục này lên một repo GitHub.
2. Trên Vercel: **Add New → Project → Import** repo đó. Vercel tự nhận ra Vite (Build: `npm run build`, Output: `dist`).
3. Mỗi lần `git push`, Vercel tự build và cập nhật.

## Thêm / sửa kiến thức

Toàn bộ kiến thức nằm trong **`src/content/`**, xếp **giống hệt menu**:

```
src/content/
  01-tra-nhanh/
    _nhom.yml                      tên nhóm + icon trên menu
    01-bang-cong-thuc-cac-thi.md   một mục trên menu
  02-tu-loai/
    01-danh-tu.md  02-tinh-tu.md  03-dong-tu.md  04-trang-tu.md  05-dai-tu.md
  03-cac-thi/
    01-hien-tai-don.md … 09-tuong-lai-hoan-thanh.md  10-phoi-hop-thi.md
  04-cau-truc-cau/
  05-menh-de-lien-tu/
  06-tu-vung/
    01-cum-tu-thong-dung.md  02-tu-gi.md
  07-listening/
```

- **Sửa một mục**: mở file `.md` tương ứng (vd *Tương lai hoàn thành* → `03-cac-thi/09-tuong-lai-hoan-thanh.md`), sửa, lưu.
- **Thêm mục**: tạo file `.md` mới trong thư mục nhóm. Số đầu tên file = thứ tự trong nhóm.
- **Đổi thứ tự**: đổi số đầu tên file / tên thư mục.
- **Thêm nhóm**: tạo thư mục mới `08-ten-nhom/` có file `_nhom.yml`:
  ```yaml
  title: Tên nhóm hiện trên menu
  icon: book   # zap, shapes, clock, blocks, link, book, headphones (khác = icon thư mục)
  ```
- **Thẻ (mục con)** là các khối `## Tiêu đề` trong file. Thứ tự thẻ = thứ tự trong file.

Tìm kiếm tự lập chỉ mục từ các file này, không phải khai báo gì thêm. File sai cú pháp hoặc `id` bị trùng thì `npm run dev` / `npm run build` / `npm test` báo lỗi kèm tên file.

## Cú pháp một file

```markdown
---
id: tlht                      # mã mục, dùng cho link #tlht (không trùng)
title: Tương lai hoàn thành
en: Future Perfect
tags: tlht future perfect     # từ khoá / viết tắt để tìm
---

## Công thức {#tlht-cong-thuc}
tags: form cau truc

=> [Chủ động] S + {will have + V3} + O
=> [Bị động] S + will have + {been + V3}
Ex: Mr. Koizumi **will have finished** the report by 5 p.m.

> [!NOTE]
> Không dùng thì tương lai sau by the time / before / when.
```

| Cú pháp | Ý nghĩa |
| --- | --- |
| `## Tên thẻ {#id}` | Bắt đầu một thẻ. `{#id}` có thể bỏ, khi đó mã được tự sinh. |
| `tags: …` | Từ khoá tìm kiếm của thẻ (dòng ngay dưới tiêu đề). |
| `=> [Nhãn] công thức` | Khối công thức. Phần trong `{…}` được tô màu. |
| `Ex: …` | Ví dụ. |
| `> [!NOTE]` / `> [!TIP]` | Ô lưu ý / mẹo. |
| ` ```quiz ` | Bài tập: `Q:` câu hỏi, `- *đáp án đúng`, `Giải thích:`. |
| `::: cols` … `\|\|\|` … `:::` | Hai cột. |
| `[[bổ sung]]`, `[[đã sửa: gốc]]`, `[[chủ động]]`, `[[bị động]]` | Nhãn nhỏ. |
| Bảng, **đậm**, *nghiêng*, danh sách, link `[chữ](#id)` | Markdown chuẩn (GFM). |

Mục **Cụm từ thông dụng** và **Từ + gì?** (thư mục `06-tu-vung`) dùng `layout: words`. Mỗi thẻ là một từ, có thêm `nghĩa:`, `nhóm:` (mã trong `categories`, nhiều mã cách nhau dấu phẩy), `nguồn:`. Trang hiển thị theo từng nhóm, đánh số theo **thứ tự khai báo trong `categories`**; menu con trỏ tới từng nhóm.

Ảnh: đặt file vào `public/assets/` rồi viết `![chú thích](/assets/ten-anh.webp)`.

## Công nghệ

| Phần | Thư viện | Lý do chọn |
| --- | --- | --- |
| Khung | **React 19 + TypeScript + Vite** | Hệ sinh thái lớn nhất, build nhanh, Vercel hỗ trợ sẵn |
| Thư viện UI | **shadcn/ui** (Radix UI) | Sidebar (menu: icon nhóm, ô lọc, cây mục con, ẩn/hiện bằng `Ctrl+B`), Button, Input, Card, Badge, Dialog, Sheet, Tooltip, Collapsible (trượt mượt), Kbd. Mã component nằm trong `src/components/ui` nên sửa được khi cần |
| Giao diện | **Tailwind CSS v4** | Sáng/tối bằng class `.dark` và token màu của shadcn (`src/index.css`) |
| Tìm kiếm | **MiniSearch** | Nhẹ, tìm theo tiền tố ("expe" → expect), chịu lỗi gõ sai, chấm điểm theo trường. Thêm bước bỏ dấu tiếng Việt và từ đệm ("cộng với gì") |
| Markdown | **marked** + **DOMPurify** | Nhanh; DOMPurify làm sạch HTML |
| Frontmatter | **yaml** | |
| Trạng thái | **zustand** | Ô tìm kiếm, theme, trạng thái mở/đóng menu |
| Test | **Vitest** + jsdom | |

## Cấu trúc mã

```
src/
  content/          kiến thức (*.md), xếp theo menu
  lib/
    content.ts      đọc thư mục nội dung -> danh sách mục (nhóm, thứ tự, kiểm tra id trùng)
    sections.ts     nạp src/content lúc build
    parse.ts        đọc một file Markdown (frontmatter, tách thẻ)
    render.ts       Markdown -> HTML (công thức, ví dụ, bài tập…)
    search.ts       chỉ mục MiniSearch + xếp hạng
    normalize.ts    bỏ dấu, từ đệm, tách từ khoá
    highlight.ts    tô sáng từ khoá trong kết quả
    groups.ts       nhóm menu, nhóm của mục từ điển
    nav.ts          cuộn tới thẻ/mục
  store/ui.ts       zustand: tìm kiếm, theme, menu
  components/
    ui/             component shadcn/ui (thêm mới: npx shadcn@latest add <tên>)
    ...             Header, Sidebar, SectionView, CardView, SearchResults, Home, Overlays
```
