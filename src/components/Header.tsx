import { Moon, Search, Sun } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Kbd } from '@/components/ui/kbd'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger, useSidebar } from '@/components/ui/sidebar'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { goHome, goTo } from '@/lib/nav'
import type { SearchHit } from '@/lib/search'
import { useUi } from '@/store/ui'

export function Header({ hits }: { hits: SearchHit[] }) {
  const { query, setQuery, selected, setSelected, theme, toggleTheme } = useUi()
  const { state, isMobile } = useSidebar()
  const showBrand = isMobile || state === 'collapsed'
  const input = useRef<HTMLInputElement>(null)

  // "/" hoặc Ctrl+K: nhảy vào ô tìm kiếm từ bất kỳ đâu
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null
      const typing = el?.tagName === 'INPUT' || el?.tagName === 'TEXTAREA' || el?.isContentEditable
      if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault()
        input.current?.focus()
        input.current?.select()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      if (query) setQuery('')
      else input.current?.blur()
      return
    }
    if (!hits.length) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelected((selected + 1) % hits.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelected((selected - 1 + hits.length) % hits.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const hit = hits[selected]
      if (hit) {
        goTo(hit.id)
        input.current?.blur()
      }
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-(--top) shrink-0 items-center gap-3 border-b bg-card/90 px-4 backdrop-blur">
      <Tooltip>
        <TooltipTrigger asChild>
          <SidebarTrigger className="size-9" />
        </TooltipTrigger>
        <TooltipContent>Ẩn / hiện menu (Ctrl B)</TooltipContent>
      </Tooltip>
      <Separator orientation="vertical" className="h-5!" />
      {showBrand && (
        <a
          href="#"
          onClick={e => {
            e.preventDefault()
            goHome()
          }}
          className="flex shrink-0 items-center gap-2 font-bold text-foreground"
        >
          <span className="grid size-8 place-items-center rounded-lg bg-primary font-extrabold text-primary-foreground">T</span>
          <span className="hidden lg:inline">TOEIC Grammar</span>
        </a>
      )}

      <div className="relative max-w-3xl flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={input}
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          spellCheck={false}
          placeholder="Tìm kiến thức…"
          aria-label="Tìm kiếm kiến thức"
          className="h-10 bg-muted pr-10 pl-10 text-base font-medium focus-visible:bg-card md:text-base [&::-webkit-search-cancel-button]:hidden"
        />
        <Kbd className="absolute top-1/2 right-2.5 hidden -translate-y-1/2 sm:inline-flex">/</Kbd>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Đổi giao diện sáng/tối" onClick={toggleTheme}>
              {theme === 'dark' ? <Moon /> : <Sun />}
            </Button>
          </TooltipTrigger>
          <TooltipContent>Đổi sáng / tối</TooltipContent>
        </Tooltip>
      </div>
    </header>
  )
}
