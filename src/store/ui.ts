import { create } from 'zustand'

type Theme = 'light' | 'dark'

export interface WordFilter {
  q: string
}
export const NO_FILTER: WordFilter = { q: '' }

interface UiState {
  /** Ô tìm kiếm trên cùng */
  query: string
  /** Kết quả đang chọn (phím ↑ ↓) */
  selected: number
  zoomSrc: string | null
  theme: Theme
  /** Ô lọc riêng của từng mục dạng từ điển: id mục -> { q } */
  wordFilters: Record<string, WordFilter>
  /**
   * Trạng thái mở/đóng trên menu do người dùng chọn: "s:<id mục>" và "g:<tên nhóm>".
   * Không có khoá = tự động (nhóm mở; mục chỉ mở khi đang xem).
   */
  navExpanded: Record<string, boolean>
  setNavExpanded(patch: Record<string, boolean>, replace?: boolean): void
  setWordFilter(sectionId: string, patch: Partial<WordFilter>): void
  resetWordFilters(): void
  setQuery(q: string): void
  setSelected(i: number): void
  zoom(src: string | null): void
  toggleTheme(): void
}

const readTheme = (): Theme => (document.documentElement.classList.contains('dark') ? 'dark' : 'light')
const readNavExpanded = (): Record<string, boolean> => {
  try {
    return JSON.parse(localStorage.getItem('navExpanded') ?? '{}')
  } catch {
    return {}
  }
}
const remember = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* chế độ riêng tư: bỏ qua */
  }
}

export const useUi = create<UiState>((set, get) => ({
  query: '',
  selected: 0,
  zoomSrc: null,
  theme: readTheme(),
  wordFilters: {},
  navExpanded: readNavExpanded(),
  setNavExpanded: (patch, replace = false) => {
    const navExpanded = replace ? patch : { ...get().navExpanded, ...patch }
    remember('navExpanded', JSON.stringify(navExpanded))
    set({ navExpanded })
  },
  setWordFilter: (sectionId, patch) =>
    set(s => ({ wordFilters: { ...s.wordFilters, [sectionId]: { ...(s.wordFilters[sectionId] ?? NO_FILTER), ...patch } } })),
  resetWordFilters: () => set({ wordFilters: {} }),
  setQuery: query => set({ query, selected: 0 }),
  setSelected: selected => set({ selected }),
  zoom: zoomSrc => set({ zoomSrc }),
  toggleTheme: () => {
    const theme: Theme = get().theme === 'dark' ? 'light' : 'dark'
    document.documentElement.classList.toggle('dark', theme === 'dark')
    remember('theme', theme)
    set({ theme })
  },
}))
