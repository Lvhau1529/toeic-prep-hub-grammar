import { ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { useUi } from '@/store/ui'

/** Phóng to ảnh */
export function Lightbox() {
  const { zoomSrc, zoom } = useUi()
  return (
    <Dialog open={!!zoomSrc} onOpenChange={open => !open && zoom(null)}>
      <DialogContent className="max-h-[95vh] w-auto max-w-[95vw] border-0 bg-transparent p-0 shadow-none sm:max-w-[95vw]">
        <DialogTitle className="sr-only">Ảnh phóng to</DialogTitle>
        {zoomSrc && <img src={zoomSrc} alt="" className="max-h-[92vh] max-w-full rounded-lg" />}
      </DialogContent>
    </Dialog>
  )
}

export function ToTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const on = () => setShow(window.scrollY > 600)
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <Button
      variant="outline"
      size="icon-lg"
      aria-label="Lên đầu trang"
      onClick={() => window.scrollTo({ top: 0 })}
      className={cn(
        'fixed right-5 bottom-5 z-26 rounded-full shadow-card transition-opacity',
        !show && 'pointer-events-none opacity-0',
      )}
    >
      <ArrowUp />
    </Button>
  )
}
