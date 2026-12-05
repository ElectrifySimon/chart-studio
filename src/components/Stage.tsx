import { useEffect, useRef, useState, type ReactNode } from 'react'

type Props = { w: number; h: number; children: ReactNode }

export function Stage({ w, h, children }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.4)

  useEffect(() => {
    const el = box.current
    if (!el) return
    // The whole card must be visible at every size, so fit both axes.
    // The height is taken from what the viewport actually shows, not from the CSS height:
    // a stale stylesheet or a mobile browser bar must not be able to crop the card.
    const fit = () => {
      const cs = getComputedStyle(el)
      const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight)
      const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)
      const rect = el.getBoundingClientRect()
      const top = Math.max(rect.top, 0)
      const bottom = Math.min(rect.bottom, window.innerHeight)
      const availW = Math.max(120, rect.width - padX)
      const availH = Math.max(120, bottom - top - padY)
      const s = Math.min(1, availW / w, availH / h)
      setScale(s > 0 ? s : 0.1)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    window.addEventListener('resize', fit)
    window.addEventListener('orientationchange', fit)
    window.visualViewport?.addEventListener('resize', fit)
    const t = window.setTimeout(fit, 250)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', fit)
      window.removeEventListener('orientationchange', fit)
      window.visualViewport?.removeEventListener('resize', fit)
      clearTimeout(t)
    }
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
