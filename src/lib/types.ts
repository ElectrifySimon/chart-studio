export type ChartType = 'line' | 'area' | 'bar' | 'bar-bg' | 'sankey' | 'line-race'
export type Format = '4:5' | '1:1' | '9:16' | '16:9'
export type FontId = 'inter' | 'grotesk' | 'serif' | 'mono' | 'system'
export type Effect =
  | 'none' | 'grid' | 'dots' | 'wash'
  | 'grain' | 'hatch' | 'glow' | 'vignette' | 'blueprint' | 'rules' | 'columns'
  | 'spotlight' | 'duotone' | 'aurora' | 'drift'
export type HeadPill = 'year-value' | 'value' | 'none'
export type BrandPlace = 'footer-right' | 'header-right' | 'none'
export type PaletteId =
  | 'paper' | 'paper-grid' | 'paper-dots'
  | 'white' | 'amber-wash'
  | 'graphite' | 'graphite-grid'
  | 'panel' | 'panel-wash'

export const DIMS: Record<Format, { w: number; h: number }> = {
  '4:5': { w: 1080, h: 1350 },
  '1:1': { w: 1080, h: 1080 },
  '9:16': { w: 1080, h: 1920 },
  '16:9': { w: 1600, h: 900 },
}

export const FORMATS: { id: Format; label: string }[] = [
  { id: '4:5', label: '4:5 portrait' },
  { id: '1:1', label: '1:1 square' },
  { id: '9:16', label: '9:16 story' },
  { id: '16:9', label: '16:9 landscape' },
]

/** One control that sets ground, ink, accent, texture and gridlines together. */
export type Palette = {
  id: PaletteId; label: string; bg: string; ink: string; accent: string; effect: Effect; grid: boolean
}

export const PALETTES: Palette[] = [
  { id: 'paper', label: 'Paper, amber', bg: '#F4F5F2', ink: '#0E1116', accent: '#FFB020', effect: 'none', grid: true },
  { id: 'paper-grid', label: 'Paper, grid', bg: '#F4F5F2', ink: '#0E1116', accent: '#FFB020', effect: 'grid', grid: false },
  { id: 'paper-dots', label: 'Paper, dots', bg: '#F4F5F2', ink: '#0E1116', accent: '#FFB020', effect: 'dots', grid: false },
  { id: 'white', label: 'White, graphite', bg: '#FFFFFF', ink: '#0E1116', accent: '#0E1116', effect: 'none', grid: true },
  { id: 'amber-wash', label: 'White, amber wash', bg: '#FFFFFF', ink: '#0E1116', accent: '#FFB020', effect: 'wash', grid: true },
  { id: 'graphite', label: 'Graphite, amber', bg: '#0E1116', ink: '#F4F5F2', accent: '#FFB020', effect: 'none', grid: true },
  { id: 'graphite-grid', label: 'Graphite, grid', bg: '#0E1116', ink: '#F4F5F2', accent: '#FFB020', effect: 'grid', grid: false },
  { id: 'panel', label: 'Panel, amber', bg: '#151A21', ink: '#F4F5F2', accent: '#FFB020', effect: 'none', grid: true },
  { id: 'panel-wash', label: 'Panel, amber wash', bg: '#151A21', ink: '#F4F5F2', accent: '#FFB020', effect: 'wash', grid: true },
]

export const FONTS: { id: FontId; label: string; stack: string }[] = [
  { id: 'inter', label: 'Inter', stack: "'Inter', ui-sans-serif, system-ui, sans-serif" },
  { id: 'grotesk', label: 'Space Grotesk', stack: "'Space Grotesk', ui-sans-serif, system-ui, sans-serif" },
  { id: 'serif', label: 'DM Serif Display', stack: "'DM Serif Display', Georgia, serif" },
  { id: 'mono', label: 'Mono', stack: 'ui-monospace, SFMono-Regular, Menlo, monospace' },
  { id: 'system', label: 'System', stack: "ui-sans-serif, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" },
]

export const EFFECTS: { id: Effect; label: string }[] = [
  { id: 'none', label: 'Plain' },
  { id: 'grid', label: 'Grid, 32 px' },
  { id: 'blueprint', label: 'Blueprint, fine grid' },
  { id: 'dots', label: 'Dots' },
  { id: 'rules', label: 'Ruled lines' },
  { id: 'columns', label: 'Columns' },
  { id: 'hatch', label: 'Diagonal hatch' },
  { id: 'wash', label: 'Accent wash, top right' },
  { id: 'glow', label: 'Accent glow, bottom left' },
  { id: 'grain', label: 'Grain' },
  { id: 'vignette', label: 'Vignette' },
  { id: 'spotlight', label: 'Accent spotlight' },
  { id: 'duotone', label: 'Duotone sweep' },
  { id: 'aurora', label: 'Aurora, moving' },
  { id: 'drift', label: 'Gradient drift, moving' },
]

// Ladder brand: amber accent, graphite ink, paper ground
export const ACCENTS: { hex: string; name: string }[] = [
  { hex: '#FFB020', name: 'Amber' },
  { hex: '#F59E0B', name: 'Gold' },
  { hex: '#E4572E', name: 'Flame' },
  { hex: '#D7263D', name: 'Signal red' },
  { hex: '#B5179E', name: 'Magenta' },
  { hex: '#FF5C8A', name: 'Rose' },
  { hex: '#7B2CBF', name: 'Violet' },
  { hex: '#4C43CD', name: 'Indigo' },
  { hex: '#2563EB', name: 'Blue' },
  { hex: '#0EA5E9', name: 'Sky' },
  { hex: '#0891B2', name: 'Cyan' },
  { hex: '#0F766E', name: 'Teal' },
  { hex: '#15803D', name: 'Green' },
  { hex: '#65A30D', name: 'Olive' },
  { hex: '#A16207', name: 'Bronze' },
  { hex: '#8B5E3C', name: 'Umber' },
  { hex: '#57534E', name: 'Stone' },
  { hex: '#0E1116', name: 'Ink' },
]
export const GROUNDS = ['#FFFFFF', '#F4F5F2', '#0E1116', '#151A21']

export type Axis = { min: number; max: number; step: number }

/** Authored by the chart kit, read only here. */
export type SankeyLink = { source: string; target: string; value: number }

/** One stroke of a line race: a name, its own colour, and its points. */
export type RaceSeries = { name: string; color: string; points: [number, number][] }

export type Sealed = {
  id: string
  schema: 1 | 2 | 3
  chartType: ChartType
  /** line, area and bar read this; a race and a sankey carry their own payloads */
  series: [number, number][]
  x: Axis
  y: Axis
  value: { prefix: string; suffix: string; decimals: number }
  hash: string
  /** bar-bg: one name per column, so the axis reads as countries rather than numbers */
  labels?: string[]
  /** line-race: many strokes on one shared x grid, each named and coloured */
  races?: RaceSeries[]
  /** sankey: nodes, links, and the column each node sits in */
  nodes?: { name: string }[]
  links?: SankeyLink[]
  depth?: Record<string, number>
  /** the entity the chart argues about, drawn in the accent */
  highlight?: string
}

export type Card = {
  /** a kicker is furniture: it can be switched off without touching the figure */
  showKicker: boolean
  /** y axis tick labels are readable furniture: they can be switched off */
  showYAxis: boolean
  kicker: string
  headline: string
  unit: string
  source: string
  who: string
  accent: string
  ink: string
  bg: string
  font: FontId
  effect: Effect
  palette: PaletteId
  brandName: string
  brandMark: boolean
  brandPlace: BrandPlace
  /** hashtag line, sits in the corner opposite the signature */
  tags: string
  format: Format
  headPill: HeadPill
  showGrid: boolean
  headlineScale: number
  readoutScale: number
  axisScale: number
  unitScale: number
  /** seconds the reveal takes to draw the series */
  reveal: number
}

export type FigureDoc = { schema: 1 | 2 | 3; sealed: Sealed; card: Partial<Card> }

export const CARD_DEFAULTS: Card = {
  showYAxis: true,
  showKicker: true,
  kicker: 'Figure',
  headline: '',
  unit: '',
  source: '',
  who: '',
  accent: '#FFB020',
  ink: '#0E1116',
  bg: '#F4F5F2',
  font: 'inter',
  effect: 'none',
  palette: 'paper',
  brandName: 'Simon Benmarraze',
  brandMark: true,
  brandPlace: 'header-right',
  tags: '#flexibility',
  format: '4:5',
  headPill: 'year-value',
  showGrid: true,
  reveal: 8,
  headlineScale: 1,
  readoutScale: 1.8,
  axisScale: 2.2,
  unitScale: 1,
}
