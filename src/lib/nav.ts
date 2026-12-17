import { useUi } from '../store/ui'

/** Đóng tìm kiếm, cuộn tới thẻ/mục theo id và nháy viền để dễ thấy */
export function goTo(id: string) {
  const ui = useUi.getState()
  ui.setQuery('')
  // thẻ từ điển có thể đang bị bộ lọc của mục ẩn đi
  if ((id.startsWith('w-') || id.includes('--')) && Object.keys(ui.wordFilters).length) ui.resetWordFilters()

  // chờ React vẽ lại (ẩn kết quả, bỏ lọc) rồi mới cuộn
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const el = document.getElementById(id)
      if (!el) return
      history.replaceState(null, '', `#${id}`)
      // Thẻ đầu tiên của mục: cuộn tới cả tiêu đề mục để thấy đang ở chủ đề nào
      const sec = el.closest<HTMLElement>('[data-section]')
      const first = sec?.querySelector('[data-card]')
      ;(first === el && sec ? sec : el).scrollIntoView({ block: 'start' })
      if (el.hasAttribute('data-card')) {
        el.classList.remove('flash')
        void el.offsetWidth
        el.classList.add('flash')
      }
    }),
  )
}

export function goHome() {
  useUi.getState().setQuery('')
  history.replaceState(null, '', location.pathname)
  window.scrollTo({ top: 0 })
}
