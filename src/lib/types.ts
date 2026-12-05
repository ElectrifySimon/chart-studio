export type ChartType = 'line' | 'area' | 'bar'
export type Format = '4:5' | '1:1'
export type BackgroundId = 'white' | 'paper' | 'grey' | 'grid' | 'dots' | 'wash' | 'ink' | 'ink-grid' | 'aubergine'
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
  background: BackgroundId
  format: Format
  headPill: 'year-value' | 'value' | 'none'
  showGrid: boolean
  headlineScale: number
}

export type FigureDoc = { schema: number; sealed: Sealed; card: Partial<Card> }

export const DIMS: Record<Format, { w: number; h: number }> = {
  '4:5': { w: 1080, h: 1350 },
  '1:1': { w: 1080, h: 1080 },
}

export const FORMATS: { id: Format; label: string }[] = [
  { id: '4:5', label: '4:5 portrait' },
  { id: '1:1', label: '1:1 square' },
]

export type Background = { id: BackgroundId; label: string; bg: string; ink: string; effect: Effect }

export const BACKGROUNDS: Background[] = [
  { id: 'white', label: 'White', bg: '#ffffff', ink: '#0f172a', effect: 'none' },
  { id: 'paper', label: 'Paper', bg: '#fbfaf7', ink: '#0f172a', effect: 'none' },
  { id: 'grey', label: 'Cool grey', bg: '#f5f7fa', ink: '#0f172a', effect: 'none' },
  { id: 'grid', label: 'White, grid', bg: '#ffffff', ink: '#0f172a', effect: 'grid' },
  { id: 'dots', label: 'White, dots', bg: '#ffffff', ink: '#0f172a', effect: 'dots' },
  { id: 'wash', label: 'Accent wash', bg: '#ffffff', ink: '#0f172a', effect: 'wash' },
  { id: 'ink', label: 'Ink', bg: '#0f172a', ink: '#f8fafc', effect: 'none' },
  { id: 'ink-grid', label: 'Ink, grid', bg: '#0f172a', ink: '#f8fafc', effect: 'grid' },
  { id: 'aubergine', label: 'Aubergine wash', bg: '#140f14', ink: '#f4f5f3', effect: 'wash' },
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
  background: 'white',
  format: '4:5',
  headPill: 'year-value',
  showGrid: true,
  headlineScale: 1,
}
