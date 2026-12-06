import { rgba } from './theme'
import type { Card, Sealed } from './types'

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const smooth = (v: number) => { const t = clamp01(v); return t * t * (3 - 2 * t) }

/** The reveal starts once the headline and the unit line have landed. */
const FROM = 0.20

/**
 * Columns that hold a background track, grown one at a time so the eye reads each
 * value as it lands rather than taking fifteen numbers at once. The track is the
 * whole axis, which is the point: every bar is measured against the same ceiling.
 */
export function barBgOption(sealed: Sealed, card: Card, u: number, t: number, family: string, tick: number) {
  const series = sealed.series || []
  if (!series.length) return { series: [] }
  const labels = sealed.labels || series.map((p) => String(p[0]))
  const n = series.length
  const tt = clamp01((t - FROM) / (1 - FROM))
  // one bar at a time: each starts a slice after its neighbour and takes a short window to rise
  const start = (i: number) => (i / Math.max(1, n)) * 0.72
  const grow = (i: number) => smooth((tt - start(i)) / 0.26)
  const top = (sealed.y?.max ?? Math.max(...series.map((p) => p[1]))) || 1
  const valueSize = Math.max(10, Math.round(12 * u * (card.readoutScale || 1) * 0.9))
  const nameSize = Math.max(9, Math.round(12 * u))

  return {
    animation: false,
    backgroundColor: 'transparent',
    textStyle: { fontFamily: family },
    grid: { left: 0, right: 0, top: Math.round(tick * 1.4), bottom: Math.round(tick * 1.1), containLabel: true },
    xAxis: {
      type: 'category',
      data: labels,
      axisLine: { lineStyle: { color: rgba(card.ink, 0.18) } },
      axisTick: { show: false },
      axisLabel: {
        fontSize: nameSize,
        fontFamily: family,
        fontWeight: 600,
        color: rgba(card.ink, 0.86),
        margin: Math.round(tick * 0.5),
        // every name is part of the reading, so ECharts is not allowed to thin them out
        interval: 0,
        rotate: n > 10 ? 38 : 0,
      },
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: top,
      interval: top > 50 ? 25 : undefined,
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { show: card.showGrid, lineStyle: { color: rgba(card.ink, 0.08) } },
      axisLabel: { fontSize: tick, fontFamily: family, color: rgba(card.ink, 0.62) },
    },
    series: [
      {
        type: 'bar',
        showBackground: true,
        backgroundStyle: { color: rgba(card.ink, 0.055), borderRadius: [2, 2, 0, 0] },
        data: series.map((p, i) => ({ value: p[1] * grow(i) })),
        barMaxWidth: Math.round(46 * u),
        itemStyle: { color: card.accent, borderRadius: [2, 2, 0, 0] },
        label: {
          show: true,
          position: 'top',
          distance: Math.round(5 * u),
          fontSize: valueSize,
          fontWeight: 700,
          fontFamily: family,
          color: rgba(card.ink, 0.92),
          formatter: (p: { dataIndex: number }) => {
            const g = grow(p.dataIndex)
            if (g < 0.85) return ''
            const v = series[p.dataIndex][1]
            return (sealed.value?.prefix || '') + (Math.round(v * 10) / 10) + (sealed.value?.suffix || '')
          },
        },
      },
    ],
  }
}

/**
 * A Sankey that fills in by column: primary sources first, then conversion,
 * then use and loss. Each ribbon fades over one step, so the eye follows the
 * chain instead of receiving the whole diagram at once.
 */
export function sankeyOption(sealed: Sealed, card: Card, u: number, t: number, family: string, tick: number) {
  const nodes = sealed.nodes || []
  const links = sealed.links || []
  if (!nodes.length) return { series: [] }
  const depth = sealed.depth || {}
  const maxDepth = Math.max(0, ...nodes.map((n) => depth[n.name] ?? 0))
  const span = 1 / (maxDepth + 1)
  const tt = clamp01((t - FROM) / (1 - FROM))
  const labelSize = Math.max(9, Math.round(11 * u * (card.axisScale || 1) * 0.55))

  const step = (d: number) => smooth((tt - d * span * 0.85) / (span * 0.9))

  return {
    animation: false,
    backgroundColor: 'transparent',
    textStyle: { fontFamily: family },
    series: [
      {
        type: 'sankey',
        left: 2, right: 2, top: 2, bottom: 2,
        nodeWidth: Math.max(7, Math.round(11 * u)),
        nodeGap: Math.max(6, Math.round(9 * u)),
        draggable: false,
        layoutIterations: 24,
        emphasis: { focus: 'adjacency' },
        label: { fontSize: labelSize, fontFamily: family, color: rgba(card.ink, 0.9), fontWeight: 600 },
        lineStyle: { curveness: 0.52, color: 'gradient' },
        data: nodes.map((n) => {
          const d = depth[n.name] ?? 0
          const o = step(d)
          return {
            name: n.name,
            depth: d,
            itemStyle: { color: rgba(card.ink, 0.16 + 0.6 * o), borderWidth: 0 },
            label: { opacity: o },
          }
        }),
        links: links.map((l) => {
          const d = depth[l.source] ?? 0
          const o = step(d)
          const hot = sealed.highlight
            ? (l.source + '>' + l.target) === sealed.highlight
            : false
          return {
            source: l.source,
            target: l.target,
            value: l.value,
            lineStyle: { opacity: 0.34 * o, color: hot ? card.accent : 'gradient' },
          }
        }),
      },
    ],
  }
}
