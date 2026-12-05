import type { FigureDoc, Card } from './types'

const KEY = 'figures:v1'

type Saved = { doc: FigureDoc; card: Card }

export function loadSaved(): Saved | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Saved) : null
  } catch {
    return null
  }
}

export function save(doc: FigureDoc, card: Card) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ doc, card }))
  } catch {
    /* quota is not worth a dialog */
  }
}
