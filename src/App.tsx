import { type CSSProperties, useDeferredValue, useEffect, useMemo } from 'react'
import { Header } from './components/Header'
import { Home } from './components/Home'
import { Lightbox, ToTop } from './components/Overlays'
import { type Lookup, SearchResults } from './components/SearchResults'
import { SectionView } from './components/SectionView'
import { AppSidebar } from './components/Sidebar'
import { SidebarInset, SidebarProvider } from './components/ui/sidebar'
import { TooltipProvider } from './components/ui/tooltip'
import { useScrollSpy } from './hooks/useScrollSpy'
import { goHome, goTo } from './lib/nav'
import { buildIndex } from './lib/search'
import { SECTIONS as sections } from './lib/sections'
import { useUi } from './store/ui'

/** Bắt click trong nội dung Markdown: link nội bộ, bài tập, phóng to ảnh */
function useContentClicks() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement
      const a = t.closest<HTMLAnchorElement>('a[href^="#"]')
      if (a) {
        e.preventDefault()
        const id = decodeURIComponent(a.getAttribute('href')!.slice(1))
        if (id) goTo(id)
        else goHome()
        return
      }
      const opt = t.closest<HTMLButtonElement>('.quiz .qo button')
      if (opt) {
        const quiz = opt.closest<HTMLElement>('.quiz')!
        const ans = Number(quiz.dataset.ans)
        const buttons = quiz.querySelectorAll('.qo button')
        buttons.forEach(b => b.classList.remove('ok', 'no'))
        buttons[ans]?.classList.add('ok')
        if (Number(opt.dataset.i) !== ans) opt.classList.add('no')
        quiz.classList.add('done')
        return
      }
      const img = t.closest<HTMLImageElement>('img[data-zoom]')
      if (img) useUi.getState().zoom(img.src)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])
}

export default function App() {
  const query = useUi(s => s.query)

  useContentClicks()
  useEffect(() => {
    // tự cuộn tới #id trong link (trình duyệt cuộn trước khi React vẽ xong nên làm lại)
    history.scrollRestoration = 'manual'
    const fromHash = () => {
      if (location.hash.length > 1) goTo(decodeURIComponent(location.hash.slice(1)))
    }
    setTimeout(fromHash, 0)
    // đổi #mục trên thanh địa chỉ cũng nhảy tới mục đó
    window.addEventListener('hashchange', fromHash)
    return () => window.removeEventListener('hashchange', fromHash)
  }, [])

  // Chỉ mục tìm kiếm dựng một lần (nội dung đóng gói lúc build)
  const index = useMemo(() => buildIndex(sections), [])
  const lookup = useMemo(
    () => new Map<string, Lookup>(sections.flatMap(s => s.cards.map(c => [c.id, { card: c, section: s }] as const))),
    [],
  )
  const deferredQuery = useDeferredValue(query)
  const { terms, hits } = useMemo(() => (deferredQuery.trim() ? index.search(deferredQuery) : { terms: [], hits: [] }), [index, deferredQuery])
  const active = useScrollSpy(sections)
  const searching = query.trim() !== ''

  return (
    <TooltipProvider delayDuration={300}>
      <SidebarProvider style={{ '--sidebar-width': '18rem' } as CSSProperties}>
      <AppSidebar sections={sections} active={active} />

      <SidebarInset>
        <Header hits={searching ? hits : []} />
        <div className="px-8 pt-6 pb-32 max-md:px-3.5">
        <div className="mx-auto max-w-[1040px]">
          <Home sections={sections} />
          {sections.map(s => (
            <SectionView key={s.path} section={s} />
          ))}
          <footer className="mt-12 text-center text-[13px] text-muted-foreground">
            Nhãn <span className="badge fix">Đã sửa</span> = đã chỉnh so với ghi chú gốc · <span className="badge add">Bổ sung</span> = phần thêm mới
          </footer>
        </div>
        </div>
      </SidebarInset>

      {searching && <SearchResults query={deferredQuery} terms={terms} hits={hits} lookup={lookup} />}
      <Lightbox />
      <ToTop />
      </SidebarProvider>
    </TooltipProvider>
  )
}
