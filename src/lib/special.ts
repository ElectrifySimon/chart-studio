import { rgba } from './theme'
import type { Card, Sealed } from './types'

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const smooth = (v: number) => { const t = clamp01(v); return t * t * (3 - 2 * t) }

/** The reveal starts once the headline and the unit line have landed. */
const FROM = 0.20

/**
 * A bar race, driven by the same progress value as every other chart, so the
 * preview, the PNG, the GIF and the MP4 all show the same order at the same
 * moment. Order is computed here rather than by ECharts realtimeSort, which
 * only works on a live animation and would fight the frame capture.
 */
export function raceOption(sealed: Sealed, card: Card, u: number, t: number, family: string, tick: number) {
  const frames = sealed.frames || []
  if (!frames.length) return { series: [] }
  const pos = clamp01((t - FROM) / (1 - FROM)) * (frames.length - 1)
  const i0 = Math.min(frames.length - 1, Math.floor(pos))
  const i1 = Math.min(frames.length - 1, i0 + 1)
  const f = pos - i0
  const a = frames[i0]
  const b = frames[i1]
  const rows = a.values.map((v, k) => ({
    name: v.name,
    value: v.value + ((b.values[k]?.value ?? v.value) - v.value) * f,
  }))
  rows.sort((x, y) => y.value - x.value)
  const top = Math.max(...rows.map((r) => r.value), 1)
  const shown = t >= FROM
  const valueSize = Math.max(11, Math.round(13 * u * (card.readoutScale || 1) * 0.8))
  const nameSize = Math.max(11, Math.round(14 * u))

  return {
    animation: false,
    backgroundColor: 'transparent',
    textStyle: { fontFamily: family },
    grid: { left: 4, right: Math.round(78 * u), top: Math.round(6 * u), bottom: Math.round(6 * u), containLabel: true },
    xAxis: { type: 'value', max: top * 1.08, show: false },
    yAxis: {
      type: 'category',
      inverse: true,
      data: rows.map((r) => r.name),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { fontSize: nameSize, fontWeight: 600, fontFamily: family, color: rgba(card.ink, 0.9), margin: Math.round(14 * u) },
    },
    series: [
      {
        type: 'bar',
        data: rows.map((r) => r.value),
        barWidth: '58%',
        itemStyle: {
          borderRadius: [0, 2, 2, 0],
          color: (p: { dataIndex: number }) => {
            const name = rows[p.dataIndex]?.name
            return name === sealed.highlight ? card.accent : rgba(card.accent, 0.42)
          },
        },
        label: {
          show: true,
          position: 'right',
          distance: Math.round(8 * u),
          fontSize: valueSize,
          fontWeight: 650,
          fontFamily: family,
          color: rgba(card.ink, 0.92),
          formatter: (p: { value: number }) => Math.round(p.value) + ' ' + (sealed.value?.suffix || ''),
        },
      },
    ],
    silent: !shown,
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
