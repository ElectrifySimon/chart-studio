import { useEffect, useRef, useState } from 'react'
import * as echarts from 'echarts/core'
import { BarChart, LineChart, ScatterChart } from 'echarts/charts'
import { GridComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { rgba } from '../lib/theme'
import type { Card, Sealed } from '../lib/types'

echarts.use([LineChart, BarChart, ScatterChart, GridComponent, CanvasRenderer])

export type Head = { x: number; y: number; label: string } | null

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const FROM = 0.10
const TO = 0.88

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
    const frac = clamp01((t - FROM) / (TO - FROM))
    const n = series.length
    const cut = chartType === 'bar' ? Math.max(1, Math.round(frac * n)) : Math.max(2, Math.round(frac * n))
    const shown = series.slice(0, cut)
    const last = shown[shown.length - 1]
    const isArea = chartType === 'area'

    // tick type is authored at 13 px on a 1080 wide card and scales with the card
    const tick = Math.max(10, Math.round(13 * u * (card.axisScale || 1)))
    // canvas needs a real family: the CSS keyword "inherit" is not a font it can build,
    // and the labels then fall back to a fixed size however the slider moves
    const family = getComputedStyle(host.current as HTMLElement).fontFamily || 'sans-serif'
    const axisText = { color: rgba(card.ink, 0.82), fontSize: tick, fontWeight: 500, fontFamily: family }

    const key = [tick, card.accent, card.ink, card.showGrid, chartType, isArea].join('|')
    const replace = styleKey.current !== key
    styleKey.current = key

    c.setOption(
      {
        animation: false,
        backgroundColor: 'transparent',
        textStyle: { fontFamily: family },
        // the x labels sit clear of the zero line on the y axis, and grow with the tick size
        grid: { left: 0, right: 0, top: Math.round(tick * 0.9), bottom: Math.round(tick * 2.1), containLabel: true },
        xAxis: {
          type: chartType === 'bar' ? 'category' : 'value',
          data: chartType === 'bar' ? series.map((p) => String(p[0])) : undefined,
          min: chartType === 'bar' ? undefined : x.min,
          // stop the axis at the last data point so the area touches the same right edge as the text
          max: chartType === 'bar' ? undefined : Math.min(x.max, series[series.length - 1][0]),
          // at big tick sizes a decade would collide with the end label, so thin the ticks out
          interval: chartType === 'bar' ? undefined : tick >= 34 ? Math.max(x.step, 20) : x.step,
          axisLine: { lineStyle: { color: rgba(card.ink, 0.18) } },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: {
            ...axisText,
            // the label at the very end would push the plot left of the text column,
            // so the axis ends flush and the last decade carries the reading
            showMaxLabel: chartType === 'bar',
            margin: Math.round(tick * 0.62),
            formatter: (v: number | string) => (chartType === 'bar' ? String(v) : String(Math.round(Number(v)))),
          },
        },
        yAxis: {
          type: 'value',
          min: y.min,
          max: y.max,
          interval: y.step,
          axisLine: { show: false },
          axisTick: { show: false },
          splitLine: { show: card.showGrid, lineStyle: { color: rgba(card.ink, 0.09) } },
          axisLabel: { ...axisText, formatter: (v: number) => String(Math.round(v)) },
        },
        series: [
          {
            type: chartType === 'bar' ? 'bar' : isArea ? 'line' : 'line',
            data: chartType === 'bar' ? shown.map((p, i) => (i < cut - 1 ? p[1] : p[1])) : shown,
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
            data: chartType === 'bar' ? [] : [last],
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

    const px = chartType === 'bar'
      ? c.convertToPixel({ gridIndex: 0 }, [cut - 1, last[1]])
      : c.convertToPixel({ gridIndex: 0 }, [last[0], last[1]])
    if (Array.isArray(px)) onHead({ x: px[0] as number, y: px[1] as number, label: headLabel(last[0], last[1]) })
    else onHead(null)
  }, [sealed, card, u, t, ready, onHead, headLabel])

  return <div ref={host} style={{ width: '100%', height: '100%' }} />
}
