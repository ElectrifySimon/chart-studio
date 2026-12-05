export function formatNumber(n: number, decimals = 0): string {
  return n.toLocaleString('en-GB', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'card'
}

export function scaleLinear(d0: number, d1: number, r0: number, r1: number) {
  const k = (r1 - r0) / (d1 - d0 || 1)
  return (v: number) => r0 + (v - d0) * k
}

export type Point = { label: string; value: number }

export function parseSeries(csv: string): Point[] {
  return csv
    .split(/\n|;/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [a, b] = line.split(/[,;\t]/)
      return { label: (a ?? '').trim(), value: Number((b ?? '').replace(/[^0-9.-]/g, '')) }
    })
    .filter((p) => p.label.length > 0 && Number.isFinite(p.value))
}

export function parseCallouts(s: string): { index: number; title: string }[] {
  return s
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [i, ...rest] = l.split(',')
      return { index: Math.max(0, Number(i) - 1), title: rest.join(',').trim() }
    })
    .filter((c) => Number.isFinite(c.index) && c.title.length > 0)
}
