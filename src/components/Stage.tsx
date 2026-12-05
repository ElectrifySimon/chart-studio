import { useEffect, useRef, useState, type ReactNode } from 'react'

type Props = { w: number; h: number; children: ReactNode }

export function Stage({ w, h, children }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.5)

  useEffect(() => {
    const el = box.current
    if (!el) return
    // fit on both axes so a tall 4:5 card is not cut by a short window;
    // the export still runs at the card's own pixel size
    const fit = () => {
      // measure the real box: the stage padding changes with the breakpoint
      const cs = getComputedStyle(el)
      const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight)
      const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)
      // Stacked layouts (tablet and phone) give the card the full column width and let the page
      // scroll; side by side, the card must fit the window on both axes.
      const stacked = window.matchMedia('(max-width: 900px)').matches
      const byWidth = (el.clientWidth - padX) / w
      const s = stacked ? Math.min(1, byWidth) : Math.min(1, byWidth, (el.clientHeight - padY) / h)
      setScale(s > 0 ? s : 0.1)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [w, h])

  return (
    <div className="stage" ref={box}>
      <div className="stage__inner" style={{ width: w * scale, height: h * scale }}>
        <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: w, height: h }}>
          {children}
        </div>
      </div>
    </div>
  )
}
