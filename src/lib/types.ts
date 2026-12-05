export type ChartType = 'line' | 'area' | 'bar'
export type Format = '4:5' | '1:1' | '16:9' | '1.91:1'
export type Axis = { min: number; max: number; step: number }
export type FontId = 'inter' | 'grotesk' | 'serif' | 'mono' | 'system'
export type Effect = 'none' | 'grid' | 'dots' | 'wash'

/** The chart and its numbers. Written by chart-kit, read only here. */
export type Sealed = {
  id: string
  schema: number
  chartType: ChartType
  series: [number, number][]
  x: Axis
  y: Axis
  value: { prefix: string; suffix: string; decimals: number }
  hash: string
}

/** Everything around the chart. This is what the rail edits. */
export type Card = {
  kicker: string
  headline: string
  unit: string
  source: string
  date: string
  who: string
  where: string
  accent: string
  ink: string
  bg: string
  font: FontId
  effect: Effect
  format: Format
  headPill: 'year-value' | 'value' | 'none'
  showGrid: boolean
  headlineScale: number
}

export type FigureDoc = { schema: number; sealed: Sealed; card: Partial<Card> }

export const DIMS: Record<Format, { w: number; h: number }> = {
  '4:5': { w: 1080, h: 1350 },
  '1:1': { w: 1080, h: 1080 },
  '16:9': { w: 1920, h: 1080 },
  '1.91:1': { w: 1200, h: 628 },
}

export const FORMATS: { id: Format; label: string }[] = [
  { id: '4:5', label: '4:5 portrait' },
  { id: '1:1', label: '1:1 square' },
  { id: '16:9', label: '16:9 deck' },
  { id: '1.91:1', label: '1.91:1 link' },
]

export const FONTS: { id: FontId; label: string; stack: string }[] = [
  { id: 'inter', label: 'Inter', stack: "'Inter', ui-sans-serif, system-ui, sans-serif" },
  { id: 'grotesk', label: 'Space Grotesk', stack: "'Space Grotesk', ui-sans-serif, system-ui, sans-serif" },
  { id: 'serif', label: 'DM Serif Display', stack: "'DM Serif Display', Georgia, serif" },
  { id: 'mono', label: 'Mono', stack: "ui-monospace, SFMono-Regular, Menlo, monospace" },
  { id: 'system', label: 'System', stack: "ui-sans-serif, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" },
]

export const EFFECTS: { id: Effect; label: string }[] = [
  { id: 'none', label: 'Plain' },
  { id: 'grid', label: 'Grid' },
  { id: 'dots', label: 'Dots' },
  { id: 'wash', label: 'Wash' },
]

export const ACCENTS = ['#0073ab', '#0c5a70', '#c2410c', '#15803d', '#7c3aed', '#111827']
export const GROUNDS = ['#ffffff', '#fbfaf7', '#f5f7fa', '#0f172a']

export const CARD_DEFAULTS: Card = {
  kicker: 'Figure',
  headline: '',
  unit: '',
  source: '',
  date: '',
  who: '',
  where: '',
  accent: '#0073ab',
  ink: '#0f172a',
  bg: '#ffffff',
  font: 'inter',
  effect: 'none',
  format: '4:5',
  headPill: 'year-value',
  showGrid: true,
  headlineScale: 1,
}
