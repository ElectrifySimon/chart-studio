
export const DURATION = 5600

export function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v
}

export function easeOut(v: number) {
  return 1 - Math.pow(1 - clamp01(v), 3)
}

/** Progress of a window [a,b] inside the 0..1 timeline, eased. */
export function step(t: number, a: number, b: number) {
  return easeOut((t - a) / Math.max(0.0001, b - a))
}

/** Fade and rise. `dist` in px, `scale` grows from 1-scale to 1. */
export function rise(t: number, a: number, b: number, dist = 18, scale = 0) {
  const e = step(t, a, b)
  const s = scale ? 1 - scale + scale * e : 1
  return {
    opacity: e,
    transform: `translateY(${(1 - e) * dist}px)${scale ? ` scale(${s})` : ''}`,
  }
}
