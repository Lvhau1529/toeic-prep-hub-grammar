import { useEffect, useState } from 'react'

/** Mục và thẻ đang nằm ở đầu màn hình (để tô sáng menu) */
export function useScrollSpy(deps: unknown) {
  const [active, setActive] = useState<{ section: string | null; card: string | null }>({ section: null, card: null })

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const y = window.scrollY + 120
      let section: HTMLElement | null = null
      for (const el of document.querySelectorAll<HTMLElement>('[data-section]')) {
        if (el.offsetTop <= y) section = el
        else break
      }
      let card: HTMLElement | null = null
      if (section) {
        for (const el of section.querySelectorAll<HTMLElement>('[data-spy]')) {
          if (el.offsetTop <= y + 40) card = el
          else break
        }
      }
      setActive(prev =>
        prev.section === (section?.id ?? null) && prev.card === (card?.id ?? null)
          ? prev
          : { section: section?.id ?? null, card: card?.id ?? null },
      )
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [deps])

  return active
}
