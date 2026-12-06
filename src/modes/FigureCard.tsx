import React, { useCallback, useRef, useState } from 'react'
import { FigureChart, type Head } from '../components/FigureChart'
import { headText } from '../lib/figure'
import { cardVars, rgba } from '../lib/theme'
import { clamp01, easeOut } from '../lib/timeline'
import type { Card, Sealed } from '../lib/types'

type Props = { sealed: Sealed; card: Card; w: number; h: number; t: number; live?: boolean }

/** The Ladder mark: three bars, shared with the GitHub identity. */
function Mark({ size, color }: { size: number; color: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" style={{ display: 'block' }}>
      <rect x="14" y="52" width="18" height="36" rx="5" fill={color} />
      <rect x="41" y="30" width="18" height="58" rx="5" fill={color} />
      <rect x="68" y="8" width="18" height="80" rx="5" fill={color} />
    </svg>
  )
}

export function FigureCard({ sealed, card, w, h, t, live }: Props) {
  const [head, setHead] = useState<Head>(null)
  const raf = useRef(0)
  const onHead = useCallback((h2: Head) => {
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(() => setHead(h2))
  }, [])
  const label = useCallback((x: number, y: number) => headText(sealed, card.headPill, x, y), [sealed, card.headPill])

  // type is authored at 1080; a landscape card scales by height so the plot keeps its room,
  // while a tall story card lifts the type, since it is read full screen on a phone
  const tall = h / w > 1.45
  const u = Math.min(w / 1080, h / 1000) * (tall ? 1.14 : 1)
  const pad = Math.round(64 * u)
  // a card saved before a field existed must not produce NaN sizes
  const headlineScale = card.headlineScale || 1
  const readoutScale = card.readoutScale || 1
  const unitScale = card.unitScale || 1
  const headSize = Math.round(44 * u * headlineScale)
  const brand = card.brandName && card.brandPlace !== 'none' ? (
    <span className={'fig-brand at-' + card.brandPlace} style={{ fontSize: Math.round(13 * u), gap: Math.round(6 * u) }}>
      {card.brandMark ? <Mark size={Math.round(12 * u)} color={card.accent} /> : null}
      <span>{card.brandName}</span>
    </span>
  ) : null
  // the hashtag always takes the corner the signature leaves empty
  const tagAtTop = card.brandPlace === 'footer-right'
  const tag = card.tags ? (
    <span className="fig-tag" style={{ fontSize: Math.round(13 * u) }}>{card.tags}</span>
  ) : null
  const right = (...items: (React.ReactNode | null)[]) => {
    const live = items.filter(Boolean) as React.ReactNode[]
    return live.length ? <span className="fig-right">{live}</span> : null
  }

  const text = (a: number, b: number) => ({
    opacity: easeOut(clamp01((t - a) / (b - a))),
    transform: `translateY(${(1 - easeOut(clamp01((t - a) / (b - a)))) * 12 * u}px)`,
  })

  return (
    <div
      className={'figcard eff-' + card.effect + (tall ? ' tall' : '')}
      style={{
        width: w,
        height: h,
        padding: pad,
        // a story keeps its lowest line clear of the platform's reply bar
        paddingBottom: tall ? pad + Math.round(w * 0.13) : pad,
        ...cardVars(card),
        background: card.bg,
      }}
    >
      <div className="fig-top" style={text(0, 0.18)}>
        {card.showKicker !== false ? <span className="fig-kicker">{card.kicker}</span> : null}
        {right(card.brandPlace === 'header-right' ? brand : null, tagAtTop ? tag : null)}
      </div>

      <h1 className="fig-head" style={{ fontSize: headSize, lineHeight: 1.16, ...text(0.02, 0.09) }}>
        {card.headline}
      </h1>
      {card.unit ? (
        <p className="fig-unit" style={{ fontSize: Math.round(18 * u * unitScale), ...text(0.09, 0.16) }}>{card.unit}</p>
      ) : null}

      <div
        className="fig-plot"
        style={{
          marginTop: tall ? 'auto' : Math.round(18 * u),
          marginBottom: tall ? 'auto' : 0,
          maxHeight: Math.round(Math.min(w * 1.15, h * 0.70)),
        }}
      >
        <FigureChart sealed={sealed} card={card} u={u} t={t} onHead={onHead} headLabel={label} />
        {head && card.headPill !== 'none' ? (
          <div
            className="fig-pill"
            style={{
              left: head.x,
              top: head.y,
              transform: `translate(${head.x > w * 0.62 ? 'calc(-100% - 12px)' : '12px'}, -50%)`,
              fontSize: Math.round(14 * u * readoutScale),
              padding: Math.round(4 * u * readoutScale) + 'px ' + Math.round(10 * u * readoutScale) + 'px',
              borderColor: rgba(card.ink, 0.14),
              color: card.ink,
              // the readout arrives with the stroke, so it fades rather than popping
              opacity: Math.max(0, Math.min(1, (t - 0.17) / 0.06)),
            }}
          >
            {head.label}
          </div>
        ) : null}
      </div>

      <div className="fig-foot" style={text(0.5, 0.62)}>
        <span className="fig-source" style={{ fontSize: Math.round(13 * u) }}>
          {card.source}
        </span>
        {right(card.brandPlace === 'footer-right' ? brand : null, tagAtTop ? null : tag)}
      </div>

      {live ? <div className="fig-frame" /> : null}
    </div>
  )
}
