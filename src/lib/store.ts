import type { FigureDoc, Card } from './types'

// Bump when new card fields land: a saved card would otherwise keep its old
// defaults and the studio would look like it ignored a change to the house style.
const KEY = 'figures:v3'

type Saved = { doc: FigureDoc; card: Card }

export function loadSaved(): Saved | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const saved = JSON.parse(raw) as Saved
    // footer-left was the source's place; a card saved with it goes back to the right
    const place = (saved.card as unknown as { brandPlace?: string }).brandPlace
    if (place === 'footer-left') saved.card.brandPlace = 'footer-right'
    delete (saved.card as unknown as { date?: string }).date
    delete (saved.card as unknown as { where?: string }).where
    return saved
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
