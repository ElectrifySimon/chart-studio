import { useEffect, useRef, useState } from 'react'
import * as echarts from 'echarts/core'
import { BarChart, CustomChart, LineChart, ScatterChart, SankeyChart } from 'echarts/charts'
import { GridComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { rgba } from '../lib/theme'
import { barBgOption, sankeyOption } from '../lib/special'
import { raceOption, raceReadout } from '../lib/race'
import type { Card, Sealed } from '../lib/types'

echarts.use([LineChart, BarChart, ScatterChart, SankeyChart, CustomChart, GridComponent, CanvasRenderer])

export type Head = { x: number; y: number; label: string } | null

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
// the same ease the copy uses, so the axes and the unit line read as one movement
const easeOut = (v: number) => 1 - Math.pow(1 - clamp01(v), 3)
// the card reads in order: kicker, headline, unit line, axes, then the stroke.
// The stroke still begins at the left end of the x axis.
const AXIS_IN = 0.09
const AXIS_OUT = 0.16
const FROM = 0.17
const TO = 1

type Props = {
  sealed: Sealed
  card: Card
  u: number
  t: number
  onHead: (h: Head) => void
  headLabel: (x: number, y: number) => string
}

/** The plot. The series is sliced to the reveal fraction; the axes never move. */
export function FigureChart({ sealed, card, u, t, onHead, headLabel }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const chart = useRef<echarts.ECharts | null>(null)
  // ECharts merges an option without rebuilding the axis label elements, so a font
  // size change is stored but never drawn. A style change must replace the option.
  const styleKey = useRef('')
  const [ready, setReady] = useState(0)

  useEffect(() => {
    if (!host.current) return
    echarts.getInstanceByDom(host.current)?.dispose()
    chart.current = echarts.init(host.current, undefined, { renderer: 'canvas', devicePixelRatio: 2 })
    ;(host.current as unknown as { __chart?: unknown }).__chart = chart.current
    const ro = new ResizeObserver(() => chart.current?.resize())
    ro.observe(host.current)
    setReady((n) => n + 1)
    return () => {
      ro.disconnect()
      chart.current?.dispose()
      chart.current = null
    }
  }, [])

  useEffect(() => {
    const c = chart.current
    if (!c) return
    const { series, x, y, chartType } = sealed
    if (chartType === 'bar-bg' || chartType === 'sankey') {
      const family = getComputedStyle(host.current as HTMLElement).fontFamily || 'sans-serif'
      const tick = Math.max(10, Math.round(13 * u * (card.axisScale || 1)))
      c.setOption(
        (chartType === 'bar-bg' ? barBgOption : sankeyOption)(sealed, card, u, t, family, tick) as never,
        true,
      )
      onHead(null)
      return
    }
    if (chartType === 'line-race') {
      const family = getComputedStyle(host.current as HTMLElement).fontFamily || 'sans-serif'
      const tick = Math.max(10, Math.round(13 * u * (card.axisScale || 1)))
      const key = [tick, family, card.bg, card.ink, card.showGrid, card.accent, card.readoutScale].join('|')
      const replace = styleKey.current !== key
      styleKey.current = key
      // the year counter is drawn inside the plot, so the card pill stays off
      c.setOption(raceOption({ sealed, card, u, t, family, tick, chart: c }) as never, replace)
      // the pill repeats the highlighted line's own readout: same number, same formatting
      const rd = t > 0.17 ? raceReadout(sealed, t) : null
      const pill =
        rd == null || card.headPill === 'none'
          ? null
          : card.headPill === 'value'
            ? rd.text
            : Math.round(rd.year) + '  ·  ' + rd.text
      const wide = c.getWidth()
      onHead(pill == null ? null : { x: wide - Math.round(tick * 0.4), y: Math.round(tick * 1.2), label: pill })
      return
    }
    const frac = clamp01((t - FROM) / (TO - FROM))
    const n = series.length
    // Bars step by whole category, but a line should crawl: the head is placed on a
    // fractional position between two points, so the stroke grows every frame instead
    // of jumping a whole point about five times a second.
    const cut = chartType === 'bar' ? Math.max(1, Math.round(frac * n)) : Math.max(2, Math.round(frac * n))
    let shown = series.slice(0, cut)
    if (chartType !== 'bar') {
      const pos = Math.max(1, Math.min(n - 0.0001, frac * (n - 1) + 1))
      const i0 = Math.floor(pos) - 1
      const f = pos - 1 - i0
      shown = series.slice(0, i0 + 1)
      const a = series[i0]
      const b = series[Math.min(n - 1, i0 + 1)]
      if (a && b && f > 0) shown.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f])
      // one point is enough at the start: the dot marks the axis origin
      if (shown.length < 1) shown = series.slice(0, 1)
    }
    const last = shown[shown.length - 1]
    // nothing of the series exists until the axes have finished arriving
    const revealed = t >= AXIS_OUT
    const isArea = chartType === 'area'

    // tick type is authored at 13 px on a 1080 wide card and scales with the card
    const tick = Math.max(10, Math.round(13 * u * (card.axisScale || 1)))
    // canvas needs a real family: the CSS keyword "inherit" is not a font it can build,
    // and the labels then fall back to a fixed size however the slider moves
    const family = getComputedStyle(host.current as HTMLElement).fontFamily || 'sans-serif'
    // the axes arrive with the copy, not before it: ten steps is a fade the eye reads
    // as continuous, and each step is cheap because the option is only rebuilt on change
    const fadeStep = Math.round(easeOut((t - AXIS_IN) / (AXIS_OUT - AXIS_IN)) * 10)
    const fade = fadeStep / 10
    const axisText = { color: rgba(card.ink, 0.82 * fade), fontSize: tick, fontWeight: 500, fontFamily: family }

    const key = [tick, card.accent, card.ink, card.showGrid, chartType, isArea, fadeStep].join('|')
    const replace = styleKey.current !== key
    styleKey.current = key

    c.setOption(
      {
        animation: false,
        backgroundColor: 'transparent',
        textStyle: { fontFamily: family },
        // the x labels sit clear of the zero line on the y axis, and grow with the tick size
        grid: {
          left: 0,
          right: 0,
          top: Math.round(tick * 0.9),
          bottom: Math.round(tick * 2.1),
          // a hidden y axis hands its gutter back: the plot starts at the content edge
          containLabel: card.showYAxis !== false,
        },
        xAxis: {
          type: chartType === 'bar' ? 'category' : 'value',
          data: chartType === 'bar' ? series.map((p) => String(p[0])) : undefined,
          min: chartType === 'bar' ? undefined : x.min,
          // a hair past the authored max so the final label has room to sit inside the plot
          max: chartType === 'bar' ? undefined : x.max + x.step * 0.08,
          // at big tick sizes a decade would collide with the end label, so thin the ticks out
          interval: chartType === 'bar' ? undefined : tick >= 38 ? x.step * 2 : x.step,
          axisLine: { lineStyle: { color: rgba(card.ink, 0.18 * fade) } },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: {
            ...axisText,
            // the last value is always labelled: it is the reading the card is arguing about
            showMaxLabel: true,
            // a hidden axis must not keep the gutter its labels used to need
            margin: card.showYAxis === false ? 0 : Math.round(tick * 0.62),
            // the padded end of the axis is still the authored last value
            formatter: (v: number | string) =>
              chartType === 'bar' ? String(v) : String(Math.round(Math.min(Number(v), x.max))),
          },
        },
        yAxis: {
          type: 'value',
          min: y.min,
          max: y.max,
          interval: y.step,
          axisLine: { show: false },
          axisTick: { show: false },
          splitLine: { show: card.showGrid, lineStyle: { color: rgba(card.ink, 0.09 * fade) } },
          axisLabel: { ...axisText, show: card.showYAxis !== false, formatter: (v: number) => String(Math.round(v)) },
        },
        series: [
          {
            type: chartType === 'bar' ? 'bar' : isArea ? 'line' : 'line',
            data: revealed ? (chartType === 'bar' ? shown.map((p) => p[1]) : shown) : [],
            smooth: false,
            symbol: 'none',
            lineStyle: { color: card.accent, width: 3 },
            itemStyle: { color: card.accent, borderRadius: chartType === 'bar' ? [3, 3, 0, 0] : 0 },
            barMaxWidth: 34,
            areaStyle: isArea
              ? {
                  color: {
                    type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                    colorStops: [
                      { offset: 0, color: rgba(card.accent, 0.22) },
                      { offset: 1, color: rgba(card.accent, 0.02) },
                    ],
                  },
                }
              : undefined,
          },
          {
            type: 'scatter',
            symbolSize: 9,
            data: chartType === 'bar' || !revealed ? [] : [last],
            itemStyle: { color: card.accent, borderColor: card.bg, borderWidth: 2 },
            silent: true,
            z: 5,
          },
        ],
      },
      // a full rebuild on every animation frame is what makes the reveal stutter:
      // merge the data, replace the option only when the style itself moved
      replace,
    )

    if (!revealed) { onHead(null); return }

    const px = chartType === 'bar'
      ? c.convertToPixel({ gridIndex: 0 }, [cut - 1, last[1]])
      : c.convertToPixel({ gridIndex: 0 }, [last[0], last[1]])
    if (Array.isArray(px)) onHead({ x: px[0] as number, y: px[1] as number, label: headLabel(last[0], last[1]) })
    else onHead(null)
  }, [sealed, card, u, t, ready, onHead, headLabel])

  return <div ref={host} style={{ width: '100%', height: '100%' }} />
}
