import type { FigureDoc, Sealed, Card } from './types'
import { CARD_DEFAULTS } from './types'
import { revealFor } from './timeline'

/** Same string on both sides of the contract: "1955.00,3.22;1955.10,3.22;..." */
export function fingerprint(series: [number, number][], labels?: string[]): string {
  const base = series.map((p) => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(';')
  // a column chart is read through its names, so the names are part of what is sealed
  return labels && labels.length ? base + '|' + labels.join(',') : base
}

export async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function hashSeries(series: [number, number][]): Promise<string> {
  return sha256(fingerprint(series))
}

/** A sankey hashes its ribbons, which are the numbers the widths encode. */
export function fingerprintLinks(links: { source: string; target: string; value: number }[]): string {
  return links.map((l) => l.source + '>' + l.target + '=' + l.value.toFixed(2)).join(';')
}

/** A race hashes every stroke: the name, its colour and its points are the figure. */
export function fingerprintRaces(races: { name: string; points: [number, number][] }[]): string {
  return races
    .map((r) => r.name + '=' + r.points.map((p) => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(';'))
    .join('|')
}

function isAxis(v: unknown): boolean {
  const a = v as { min?: unknown; max?: unknown }
  return !!a && typeof a.min === 'number' && typeof a.max === 'number'
}

function validate(doc: FigureDoc) {
  const s = doc.sealed
  if (!s) throw new Error('No sealed block: this is not a figure file')
  if (s.schema !== 1 && s.schema !== 2 && s.schema !== 3) throw new Error('Schema ' + String(s.schema) + ': this studio reads schema 1, 2 and 3')
  if (s.chartType === 'sankey') {
    if (!Array.isArray(s.nodes) || s.nodes.length < 2) throw new Error('a sankey needs sealed.nodes')
    if (!Array.isArray(s.links) || s.links.length < 1) throw new Error('a sankey needs sealed.links')
  } else if (s.chartType === 'line-race') {
    if (!Array.isArray(s.races) || s.races.length < 2) throw new Error('a line race needs sealed.races')
    s.races.forEach((r) => {
      if (!r.name || !Array.isArray(r.points) || r.points.length < 2) {
        throw new Error('a line race stroke needs a name and at least two points')
      }
    })
  } else if (!Array.isArray(s.series) || s.series.length < 2) {
    throw new Error('sealed.series is missing or too short')
  }
  if (!isAxis(s.x) || !isAxis(s.y)) throw new Error('sealed.x or sealed.y imports are not a min and max')
  if (!s.value) throw new Error('sealed.value is missing the number format')
  if (!s.id) throw new Error('sealed.id is missing')
}

/** Reads figure JSON text and refuses it if the series under the card has moved. */
export async function readFigure(text: string): Promise<FigureDoc> {
  let doc: FigureDoc
  try {
    doc = JSON.parse(text) as FigureDoc
  } catch {
    throw new Error('Not valid JSON')
  }
  validate(doc)
  const s = doc.sealed
  const now = await sha256(
    s.chartType === 'sankey'
      ? fingerprintLinks(s.links || [])
      : s.chartType === 'line-race'
        ? fingerprintRaces(s.races || [])
        : fingerprint(s.series, s.labels),
  )
  if (doc.sealed.hash && doc.sealed.hash !== now) {
    throw new Error(
      'Series hash mismatch: the numbers in this file are not the numbers the card was built on (' +
        doc.sealed.hash.slice(0, 8) + ' expected, ' + now.slice(0, 8) + ' found)',
    )
  }
  doc.sealed.hash = now
  return doc
}

/** Reads a figure file and refuses it if the series under the card has moved. */
export async function loadFigure(file: File): Promise<FigureDoc> {
  return readFigure(await file.text())
}

export function cardFrom(doc: FigureDoc): Card {
  const s = doc.sealed
  const n = s.chartType === 'line-race' ? (s.races?.[0]?.points.length ?? 0) : s.series.length
  return { ...CARD_DEFAULTS, reveal: revealFor(n), ...doc.card }
}

export function fmtValue(sealed: Sealed, v: number): string {
  const n = v.toLocaleString('en-GB', {
    minimumFractionDigits: sealed.value.decimals,
    maximumFractionDigits: sealed.value.decimals,
  })
  return sealed.value.prefix + n + sealed.value.suffix
}

export function headText(sealed: Sealed, mode: Card['headPill'], x: number, y: number): string {
  if (mode === 'none') return ''
  const value = fmtValue(sealed, y)
  if (mode === 'value') return value
  return String(Math.round(x)) + '  \u00b7  ' + value
}
