import type { Card, Sealed } from './types'

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

/** The reveal starts once the headline and the unit line have landed. */
const FROM = 0.17
const TO = 1

type Props = {
  sealed: Sealed
  card: Card
  u: number
  t: number
  family: string
  tick: number
  /** the live chart, so label anchors can be measured in pixels */
  chart: { convertToPixel: (finder: { gridIndex: number }, p: [number, number]) => number[] | null }
}

/** The year the strokes have reached at timeline position t. */
export function raceYear(sealed: Sealed, t: number): number | null {
  const races = sealed.races || []
  if (races.length < 2) return null
  const n = Math.min(...races.map((r) => r.points.length))
  if (!n) return null
  const frac = clamp01((t - FROM) / (TO - FROM))
  const pos = Math.max(1, Math.min(n - 0.0001, frac * (n - 1) + 1))
  const i0 = Math.floor(pos) - 1
  const f = pos - 1 - i0
  const years = races[0].points.map((p) => p[0])
  return years[i0] + (years[Math.min(n - 1, i0 + 1)] - years[i0]) * f
}

/**
 * The readout the card pill shows at timeline position t: the year, and the value of the
 * emphasis stroke (or the first one) at that year, formatted with the sealed number rules.
 */
export function raceReadout(
  sealed: Sealed,
  t: number,
): { year: number; text: string } | null {
  const races = sealed.races || []
  if (!races.length) return null
  const year = raceYear(sealed, t)
  if (year == null) return null
  const race = races.find((r) => r.name === sealed.highlight) || races[0]
  const pts = race.points
  if (!pts.length) return null
  let i = 0
  while (i < pts.length - 2 && pts[i + 1][0] <= year) i++
  const a = pts[i]
  const b = pts[Math.min(pts.length - 1, i + 1)]
  const f = b[0] === a[0] ? 0 : (year - a[0]) / (b[0] - a[0])
  const v = a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, f))
  const dp = sealed.value?.decimals ?? 2
  const text =
    (sealed.value?.prefix || '') +
    v.toLocaleString('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp }) +
    (sealed.value?.suffix || '')
  return { year, text }
}

/**
 * A line race: every stroke draws at once on one clock, each carrying its name and
 * current value at the head, with a single year counter. The comparison is the point,
 * so the labels get a reserved band on the right and are spread in pixel space; two
 * continents with the same rate would otherwise print on top of each other.
 */
export function raceOption({ sealed, card, u, t, family, tick, chart }: Props) {
  const races = sealed.races || []
  if (races.length < 2) return { series: [] }

  const { x, y } = sealed
  const n = Math.min(...races.map((r) => r.points.length))
  const frac = clamp01((t - FROM) / (TO - FROM))
  const pos = Math.max(1, Math.min(n - 0.0001, frac * (n - 1) + 1))
  const i0 = Math.floor(pos) - 1
  const f = pos - 1 - i0

  const shown = races.map((r) => {
    const slice = r.points.slice(0, i0 + 1)
    const a = r.points[i0]
    const b = r.points[Math.min(n - 1, i0 + 1)]
    if (a && b && f > 0) slice.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f])
    return slice
  })

  const dp = sealed.value?.decimals ?? 2
  const fmt = (v: number) =>
    (sealed.value?.prefix || '') +
    v.toLocaleString('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp }) +
    (sealed.value?.suffix || '')

  // the per-line readout follows the card's Readout size, the same slider the pill uses
  const labelSize = Math.max(9, Math.round(11.5 * u * (card.readoutScale || 1)))
  const gap = Math.round(9 * u)

  // two strokes with the same value stack their labels on one pixel: nudge each
  // name apart vertically, in pixel space, before drawing it
  const gapPx = labelSize * 1.3
  const heads = shown.map((s) => s[s.length - 1])
  const py = heads.map((h) => {
    const v = chart.convertToPixel({ gridIndex: 0 }, [h[0], h[1]])
    return Array.isArray(v) ? v[1] : null
  })
  const offs = shown.map(() => 0)
  if (py.every((v) => v != null)) {
    const order = py.map((_, i) => i).sort((a, b) => (py[a] as number) - (py[b] as number))
    const want = order.map((i) => py[i] as number)
    for (let j = 1; j < want.length; j++) {
      if (want[j] - want[j - 1] < gapPx) want[j] = want[j - 1] + gapPx
    }
    order.forEach((i, k) => { offs[i] = want[k] - (py[i] as number) })
  }

  // the labels sit in headroom past the last year, inside the plot, so the axes span the
  // whole card the way every other chart in the studio does
  // how much empty axis to leave after the last year: exactly enough for the widest
  // name and value in the label font, measured, so the axes still span the full card
  const meter = document.createElement('canvas').getContext('2d')
  let widest = 120
  if (meter) {
    meter.font = '600 ' + labelSize + 'px ' + family
    races.forEach((r) => {
      r.points.forEach((p) => {
        const w = meter.measureText(r.name + '  ' + fmt(p[1])).width
        if (w > widest) widest = w
      })
    })
  }
  const plotW = Math.max(
    240,
    ((chart as unknown as { getWidth?: () => number })?.getWidth?.() || 900) - tick * 2,
  )
  const need = widest + gap
  const span = x.max - x.min
  const headroom = (need * span) / Math.max(80, plotW - need)

  const effStep = tick >= 38 ? x.step * 2 : x.step
  // the same gap the axis uses for its own numbers, so the end year sits on their line
  const xMargin = card.showYAxis === false ? 0 : Math.round(tick * 0.62)

  return {
    animation: false,
    backgroundColor: 'transparent',
    textStyle: { fontFamily: family },
    // the plot keeps a right band for the names, so no stroke runs under its own label
    grid: {
      left: 0,
      right: Math.round(2 * u),
      top: Math.round(tick * 0.9),
      bottom: Math.round(tick * 2.1),
      containLabel: card.showYAxis !== false,
    },
    xAxis: {
      type: 'value',
      min: x.min,
      max: x.max + headroom,
      interval: effStep,
      axisLine: { lineStyle: { color: card.ink, opacity: 0.18 } },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: {
        showMaxLabel: false,
        fontSize: tick,
        fontWeight: 500,
        fontFamily: family,
        color: card.ink,
        opacity: 0.82,
        margin: xMargin,
        formatter: (v: number) => (v > x.max - effStep * 0.45 ? '' : String(Math.round(v))),
      },
    },
    yAxis: {
      type: 'value',
      min: y.min,
      max: y.max,
      interval: y.step,
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { show: card.showGrid, lineStyle: { color: card.ink, opacity: 0.09 } },
      axisLabel: {
        show: card.showYAxis !== false,
        fontSize: tick,
        fontWeight: 500,
        fontFamily: family,
        color: card.ink,
        opacity: 0.82,
        formatter: (v: number) => String(Math.round(v)),
      },
    },
    series: [
      ...races.map((r, i) => ({
        id: 'race-' + r.name,
        name: r.name,
        type: 'line' as const,
        symbol: 'none',
        data: t >= FROM ? shown[i] : [],
        lineStyle: {
          color: r.name === sealed.highlight ? card.accent : r.color,
          width: Math.max(2, Math.round((r.name === sealed.highlight ? 3.2 : 2.4) * u)),
          cap: 'round' as const,
        },
        itemStyle: { color: r.name === sealed.highlight ? card.accent : r.color },
        emphasis: { focus: 'series' as const },
        z: r.name === sealed.highlight ? 3 : 2,
      })),
      ...races.map((r, i) => ({
        id: 'head-' + r.name,
        name: r.name,
        type: 'custom' as const,
        data: t >= FROM ? [[heads[i][0], heads[i][1], offs[i]]] : [],
        clip: false,
        silent: true,
        z: 4,
        renderItem: (params: unknown, api: {
          coord: (p: [number, number]) => number[]
          value: (k: number) => number
        }) => {
          const pt = api.coord([api.value(0), api.value(1)])
          const dy = api.value(2)
          return {
            type: 'group',
            children: [
              {
                type: 'circle',
                shape: { cx: pt[0], cy: pt[1], r: Math.max(2.5, 3.4 * u) },
                style: {
                  fill: r.name === sealed.highlight ? card.accent : r.color,
                  stroke: card.bg,
                  lineWidth: Math.max(1, 1.6 * u),
                },
              },
              {
                type: 'text',
                style: {
                  x: pt[0] + gap,
                  y: pt[1] + dy,
                  text: r.name + '  ' + fmt(heads[i][1]),
                  fill: r.name === sealed.highlight ? card.accent : r.color,
                  font: '600 ' + labelSize + 'px ' + family,
                  textAlign: 'left',
                  textVerticalAlign: 'middle',
                },
              },
            ],
          }
        },
      })),
      // the axis needs its last year named: ticks stop short of it, so the end is drawn
      {
        id: 'axis-end',
        type: 'custom' as const,
        data: [[x.max, y.min]],
        clip: false,
        silent: true,
        z: 5,
        renderItem: (
          _p: unknown,
          api: { coord: (p: [number, number]) => number[]; value: (k: number) => number },
        ) => {
          const pt = api.coord([api.value(0), api.value(1)])
          return {
            type: 'text',
            style: {
              x: pt[0],
              y: pt[1] + xMargin,
              text: String(Math.round(x.max)),
              fill: card.ink,
              opacity: 0.82,
              font: '500 ' + tick + 'px ' + family,
              textAlign: 'center',
              textVerticalAlign: 'top',
            },
          }
        },
      },
    ],
  }
}
