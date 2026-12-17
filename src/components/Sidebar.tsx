import {
  BookA,
  Blocks,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Clock3,
  FolderOpen,
  Headphones,
  Link2,
  type LucideIcon,
  Shapes,
  X,
  Zap,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'
import { groupSections, wordGroups } from '@/lib/groups'
import { goHome } from '@/lib/nav'
import { norm } from '@/lib/normalize'
import type { Section } from '@/lib/types'
import { cn } from '@/lib/utils'
import { useUi } from '@/store/ui'

type Active = { section: string | null; card: string | null }

/** Icon của nhóm: ghi tên trong _nhom.yml (icon: clock). Tên không có trong danh sách -> icon thư mục */
const GROUP_ICONS: Record<string, LucideIcon> = {
  zap: Zap,
  shapes: Shapes,
  clock: Clock3,
  blocks: Blocks,
  link: Link2,
  book: BookA,
  headphones: Headphones,
}

const shortTitle = (t: string) => t.replace(/ \(.*\)$/, '')

/** Mục con của một mục: các thẻ, hoặc các nhóm (đánh số) với mục dạng từ điển */
function subItems(s: Section): { id: string; label: string; count?: number }[] {
  if (s.layout === 'words') return wordGroups(s).map((g, i) => ({ id: g.anchor, label: `${i + 1}. ${g.label}`, count: g.cards.length }))
  return s.cards.length > 1 ? s.cards.map(c => ({ id: c.id, label: c.title })) : []
}

/** Lọc menu: giữ mục khớp tên/từ khoá, hoặc mục có mục con khớp */
function filterMenu(sections: Section[], q: string) {
  const words = norm(q).split(/\s+/).filter(Boolean)
  const hit = (text: string) => words.every(w => norm(text).includes(w))
  return sections.flatMap(s => {
    const subs = subItems(s)
    if (!words.length || hit(`${s.title} ${s.en} ${s.tags} ${s.group}`)) return [{ section: s, subs }]
    const matched = subs.filter(x => hit(x.label))
    return matched.length ? [{ section: s, subs: matched }] : []
  })
}

const ACTIVE_BTN = 'data-[active=true]:bg-brand-soft data-[active=true]:font-semibold data-[active=true]:text-brand-ink'

export function AppSidebar({ sections, active }: { sections: Section[]; active: Active }) {
  const { navExpanded, setNavExpanded } = useUi()
  const { isMobile, setOpenMobile } = useSidebar()
  const [filter, setFilter] = useState('')
  // mục vừa bấm: mở ngay, không chờ trang cuộn tới (hết hiệu lực khi mục đang xem đổi)
  const [clicked, setClicked] = useState<{ id: string; from: string | null } | null>(null)
  const justClicked = (id: string) => clicked?.id === id && clicked.from === active.section
  const content = useRef<HTMLDivElement>(null)
  const filtering = filter.trim() !== ''

  const rows = useMemo(() => filterMenu(sections, filter), [sections, filter])
  const groups = useMemo(() => {
    const bySection = new Map(rows.map(r => [r.section.id, r.subs]))
    return groupSections(rows.map(r => r.section)).map(([g, items]) => [g, items.map(s => ({ s, subs: bySection.get(s.id)! }))] as const)
  }, [rows])

  // Có mục con nào đang mở không (tính cả mục tự mở vì đang xem) -> quyết định nút gộp làm gì
  const anyOpen = sections.some(
    s => subItems(s).length > 0 && (navExpanded[`s:${s.id}`] ?? (active.section === s.id || justClicked(s.id))),
  )

  const setAll = (open: boolean) => {
    const next: Record<string, boolean> = {}
    for (const [g, items] of groupSections(sections)) {
      next[`g:${g}`] = true // luôn mở nhóm để thấy các mục
      for (const s of items) if (subItems(s).length) next[`s:${s.id}`] = open
    }
    setNavExpanded(next, true)
  }

  /** Đưa một mục về chế độ tự động (mở khi đang xem) và mở nhóm chứa nó */
  const autoExpand = (s: Section) => {
    const cur = useUi.getState().navExpanded
    if (cur[`s:${s.id}`] === undefined && cur[`g:${s.group}`] !== false) return
    const next = { ...cur }
    delete next[`s:${s.id}`]
    if (next[`g:${s.group}`] === false) next[`g:${s.group}`] = true
    setNavExpanded(next, true)
  }

  // Nhảy tới mục nào (bấm menu, tìm kiếm, link, cuộn trang) thì tự mở mục đó,
  // kể cả khi trước đó đã thu gọn bằng tay
  useEffect(() => {
    const s = sections.find(x => x.id === active.section)
    if (s) autoExpand(s)
  }, [active.section]) // eslint-disable-line react-hooks/exhaustive-deps

  // Giữ mục đang xem luôn hiện trong vùng cuộn của menu
  useEffect(() => {
    const box = content.current
    const a = box?.querySelector<HTMLElement>(`[data-nav="${active.section}"]`)
    if (!a || !box) return
    const r = a.getBoundingClientRect()
    const b = box.getBoundingClientRect()
    if (r.top < b.top + 8 || r.bottom > b.bottom - 8) box.scrollTop += r.top - b.top - b.height / 3
  }, [active.section])

  return (
    <Sidebar collapsible="offcanvas">
      <SidebarHeader className="gap-2.5 border-b border-sidebar-border px-3 pt-3 pb-3">
        <a
          href="#"
          onClick={e => {
            e.preventDefault()
            goHome()
            if (isMobile) setOpenMobile(false)
          }}
          className="flex items-center gap-2.5 rounded-md px-1 py-0.5"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary font-extrabold text-primary-foreground">T</span>
          <span className="leading-tight">
            <span className="block font-bold text-sidebar-foreground">TOEIC Grammar</span>
            <span className="block text-xs text-muted-foreground">Tra cứu nhanh ngữ pháp</span>
          </span>
        </a>
        <div className="relative">
          <SidebarInput
            value={filter}
            onChange={e => setFilter(e.target.value)}
            onKeyDown={e => e.key === 'Escape' && setFilter('')}
            placeholder="Lọc menu…"
            aria-label="Lọc mục lục"
            className="h-8 pr-8"
          />
          {filtering && (
            <button type="button" aria-label="Xoá lọc" onClick={() => setFilter('')} className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              <X className="size-4" />
            </button>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent
        ref={content}
        // bấm một mục trên điện thoại thì đóng menu
        onClickCapture={e => {
          if (isMobile && (e.target as HTMLElement).closest('a')) setOpenMobile(false)
        }}
      >
        {!groups.length && <p className="px-4 py-6 text-center text-sm text-muted-foreground">Không có mục nào khớp “{filter}”.</p>}

        {groups.map(([group, items]) => {
          const Icon = GROUP_ICONS[items[0]?.s.groupIcon ?? ''] ?? FolderOpen
          const groupKey = `g:${group}`
          const groupOpen = filtering || (navExpanded[groupKey] ?? true)
          return (
            <Collapsible key={group} open={groupOpen} onOpenChange={v => setNavExpanded({ [groupKey]: v })} className="group/grp">
              <SidebarGroup className="py-1">
                <SidebarGroupLabel asChild className="text-[11.5px] font-bold tracking-wider uppercase hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
                  <CollapsibleTrigger className="w-full">
                    <Icon className="mr-1.5" />
                    {group}
                    <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/grp:rotate-90" />
                  </CollapsibleTrigger>
                </SidebarGroupLabel>
                <CollapsibleContent>
                  <SidebarGroupContent>
                    <SidebarMenu className="gap-0.5">
                      {items.map(({ s, subs }) => {
                        const isActive = active.section === s.id
                        const key = `s:${s.id}`
                        // chưa chọn thủ công: tự mở khi đang xem mục này
                        const open = filtering || (navExpanded[key] ?? (isActive || justClicked(s.id)))
                        const button = (
                          <SidebarMenuButton asChild isActive={isActive} tooltip={s.en} className={cn('h-8', ACTIVE_BTN)}>
                            <a
                              href={`#${s.id}`}
                              data-nav={s.id}
                              onClick={() => {
                                setClicked({ id: s.id, from: active.section })
                                autoExpand(s)
                              }}
                            >
                              <span className="truncate">{shortTitle(s.title)}</span>
                            </a>
                          </SidebarMenuButton>
                        )
                        if (!subs.length) {
                          return <SidebarMenuItem key={s.id}>{button}</SidebarMenuItem>
                        }
                        return (
                          <Collapsible key={s.id} asChild open={open} onOpenChange={v => setNavExpanded({ [key]: v })}>
                            <SidebarMenuItem>
                              {button}
                              <CollapsibleTrigger asChild>
                                <SidebarMenuAction
                                  className="top-1.5 [&>svg]:transition-transform [&>svg]:duration-200 data-[state=open]:[&>svg]:rotate-90"
                                  aria-label={`${open ? 'Thu gọn' : 'Mở rộng'} ${s.title}`}
                                >
                                  <ChevronRight />
                                </SidebarMenuAction>
                              </CollapsibleTrigger>
                              <CollapsibleContent>
                                <SidebarMenuSub className="mr-0 py-1">
                                  {subs.map(sub => (
                                    <SidebarMenuSubItem key={sub.id}>
                                      <SidebarMenuSubButton asChild isActive={active.card === sub.id} className={ACTIVE_BTN}>
                                        <a href={`#${sub.id}`}>
                                          <span className="truncate">{sub.label}</span>
                                          {sub.count !== undefined && <span className="ml-auto text-xs text-muted-foreground">{sub.count}</span>}
                                        </a>
                                      </SidebarMenuSubButton>
                                    </SidebarMenuSubItem>
                                  ))}
                                </SidebarMenuSub>
                              </CollapsibleContent>
                            </SidebarMenuItem>
                          </Collapsible>
                        )
                      })}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </CollapsibleContent>
              </SidebarGroup>
            </Collapsible>
          )
        })}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-2">
        {/* Một nút: đang có mục mở thì thu gọn hết, ngược lại mở rộng hết */}
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-muted-foreground hover:text-foreground"
          aria-label={anyOpen ? 'Thu gọn tất cả' : 'Mở rộng tất cả'}
          onClick={() => setAll(!anyOpen)}
        >
          {anyOpen ? <ChevronsDownUp /> : <ChevronsUpDown />}
          {anyOpen ? 'Thu gọn tất cả' : 'Mở rộng tất cả'}
        </Button>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
