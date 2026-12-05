import { useCallback, useRef, useState } from 'react'
import { FigureChart, type Head } from '../components/FigureChart'
import { headText } from '../lib/figure'
import { cardVars, rgba } from '../lib/theme'
import { clamp01, easeOut } from '../lib/timeline'
import type { Card, Sealed } from '../lib/types'

type Props = { sealed: Sealed; card: Card; w: number; h: number; t: number; live?: boolean }

export function FigureCard({ sealed, card, w, h, t, live }: Props) {
  const [head, setHead] = useState<Head>(null)
  const raf = useRef(0)
  const onHead = useCallback((h2: Head) => {
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(() => setHead(h2))
  }, [])
  const label = useCallback((x: number, y: number) => headText(sealed, card.headPill, x, y), [sealed, card.headPill])

  const u = w / 1080                       // every size below is authored at 1080 wide
  const pad = Math.round(64 * u)
  const headSize = Math.round(44 * u * card.headlineScale)
  const text = (a: number, b: number) => ({
    opacity: easeOut(clamp01((t - a) / (b - a))),
    transform: `translateY(${(1 - easeOut(clamp01((t - a) / (b - a)))) * 12 * u}px)`,
  })

  return (
    <div
      className={'figcard eff-' + card.effect}
      style={{ width: w, height: h, padding: pad, ...cardVars(card), background: card.bg }}
    >
      <div className="fig-top" style={text(0, 0.18)}>
        <span className="fig-kicker">{card.kicker}</span>
        {card.date ? <span className="fig-date">{card.date}</span> : null}
      </div>

      <h1 className="fig-head" style={{ fontSize: headSize, lineHeight: 1.16, ...text(0.04, 0.26) }}>
        {card.headline}
      </h1>
      {card.unit ? (
        <p className="fig-unit" style={{ fontSize: Math.round(18 * u), ...text(0.14, 0.32) }}>{card.unit}</p>
      ) : null}

      <div className="fig-plot" style={{ marginTop: Math.round(18 * u) }}>
        <FigureChart sealed={sealed} card={card} t={t} onHead={onHead} headLabel={label} />
        {head && card.headPill !== 'none' && t > 0.2 ? (
          <div
            className="fig-pill"
            style={{
              left: head.x,
              top: head.y,
              transform: `translate(${head.x > w * 0.62 ? 'calc(-100% - 12px)' : '12px'}, -50%)`,
              fontSize: Math.round(14 * u),
              borderColor: rgba(card.ink, 0.12),
              color: card.ink,
            }}
          >
            {head.label}
          </div>
        ) : null}
      </div>

      <div className="fig-foot" style={text(0.5, 0.62)}>
        <span className="fig-source" style={{ fontSize: Math.round(13 * u) }}>{card.source}</span>
        {card.who ? (
          <span className="fig-by" style={{ fontSize: Math.round(13 * u) }}>{card.who}{card.where ? ' \u00b7 ' + card.where : ''}</span>
        ) : null}
      </div>

      {live ? <div className="fig-frame" /> : null}
    </div>
  )
}
