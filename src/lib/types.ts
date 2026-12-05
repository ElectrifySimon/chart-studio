export type ChartType = 'line' | 'area' | 'bar'
export type Format = '4:5' | '1:1'
export type BackgroundId = 'white' | 'paper' | 'paper-grid' | 'paper-dots' | 'amber-wash' | 'graphite' | 'graphite-grid' | 'panel' | 'panel-wash'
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
  { id: 'white', label: 'White', bg: '#FFFFFF', ink: '#0E1116', effect: 'none' },
  { id: 'paper', label: 'Paper', bg: '#F4F5F2', ink: '#0E1116', effect: 'none' },
  { id: 'paper-grid', label: 'Paper, grid', bg: '#F4F5F2', ink: '#0E1116', effect: 'grid' },
  { id: 'paper-dots', label: 'Paper, dots', bg: '#F4F5F2', ink: '#0E1116', effect: 'dots' },
  { id: 'amber-wash', label: 'Amber wash', bg: '#FFFFFF', ink: '#0E1116', effect: 'wash' },
  { id: 'graphite', label: 'Graphite', bg: '#0E1116', ink: '#F4F5F2', effect: 'none' },
  { id: 'graphite-grid', label: 'Graphite, grid', bg: '#0E1116', ink: '#F4F5F2', effect: 'grid' },
  { id: 'panel', label: 'Panel', bg: '#151A21', ink: '#F4F5F2', effect: 'none' },
  { id: 'panel-wash', label: 'Panel, amber wash', bg: '#151A21', ink: '#F4F5F2', effect: 'wash' },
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

// Ladder brand: amber accent, graphite ink, paper ground
export const ACCENTS = ['#FFB020', '#E08E00', '#0E1116', '#3F4A57']
export const GROUNDS = ['#FFFFFF', '#F4F5F2', '#0E1116', '#151A21']

export const CARD_DEFAULTS: Card = {
  kicker: 'Figure',
  headline: '',
  unit: '',
  source: '',
  date: '',
  who: '',
  where: '',
  accent: '#FFB020',
  ink: '#0E1116',
  bg: '#F4F5F2',
  font: 'inter',
  effect: 'none',
  background: 'white',
  format: '4:5',
  headPill: 'year-value',
  showGrid: true,
  headlineScale: 1,
}
