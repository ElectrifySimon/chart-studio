import type { CSSProperties } from 'react'
import type { Card } from './types'
import { FONTS } from './types'

export function hexToRgb(hex: string) {
  const h = hex.replace('#', '')
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  const n = parseInt(v.slice(0, 6), 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

export function rgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex)
  return `rgba(${r},${g},${b},${alpha})`
}

export function luminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex)
  const f = (v: number) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}

export function contrast(a: string, b: string): number {
  const la = luminance(a)
  const lb = luminance(b)
  const hi = Math.max(la, lb)
  const lo = Math.min(la, lb)
  return (hi + 0.05) / (lo + 0.05)
}

export function fontStack(id: Card['font']): string {
  return FONTS.find((f) => f.id === id)?.stack ?? FONTS[0].stack
}

export function cardVars(c: Card): CSSProperties {
  // secondary text needs more weight on a dark ground to stay readable
  const dark = luminance(c.bg) < 0.35
  return {
    ['--fig-accent' as string]: c.accent,
    ['--fig-ink' as string]: c.ink,
    ['--fig-bg' as string]: c.bg,
    ['--fig-muted' as string]: rgba(c.ink, dark ? 0.72 : 0.55),
    ['--fig-line' as string]: rgba(c.ink, dark ? 0.16 : 0.12),
    // texture ink, deliberately stronger than the gridline colour
    ['--fig-tex' as string]: rgba(c.ink, dark ? 0.4 : 0.3),
    ['--fig-font' as string]: fontStack(c.font),
  }
}
