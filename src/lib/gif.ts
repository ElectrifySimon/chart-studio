import { GIFEncoder, quantize } from 'gifenc'
import { cardBlob } from './export'

/**
 * Yields long enough for React to commit and the DOM to settle.
 * rAF is throttled to zero in a hidden tab, so it must never be the only
 * signal: the timer resolves the wait regardless of tab visibility.
 */
export function nextPaint(): Promise<void> {
  return new Promise((resolve) => {
    let done = false
    const finish = () => {
      if (done) return
      done = true
      resolve()
    }
    requestAnimationFrame(finish)
    setTimeout(finish, 40)
  })
}


/**
 * Ordered (Bayer 8x8) dithering onto a fixed palette. Per-frame palettes make
 * flat fields shift colour from frame to frame, and error-diffusion noise
 * destroys GIF compression; a fixed palette plus a regular pattern removes the
 * banding without either problem.
 */
const BAYER = [
  [0, 32, 8, 40, 2, 34, 10, 42], [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38], [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41], [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37], [63, 31, 55, 23, 61, 29, 53, 21],
]

function ditherToPalette(data: Uint8ClampedArray, w: number, h: number, palette: number[][]): Uint8Array {
  const out = new Uint8Array(w * h)
  const cache = new Map<number, number>()
  const nearest = (r: number, g: number, b: number) => {
    const key = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2)
    const hit = cache.get(key)
    if (hit !== undefined) return hit
    let best = 0
    let bestD = Infinity
    for (let i = 0; i < palette.length; i++) {
      const p = palette[i]
      const dr = r - p[0]
      const dg = g - p[1]
      const db = b - p[2]
      const d = dr * dr * 2 + dg * dg * 4 + db * db * 3
      if (d < bestD) { bestD = d; best = i }
    }
    cache.set(key, best)
    return best
  }
  const amp = 8
  for (let y = 0; y < h; y++) {
    const row = BAYER[y & 7]
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4
      const off = (row[x & 7] / 64 - 0.5) * amp
      const r = Math.max(0, Math.min(255, data[p] + off)) | 0
      const g = Math.max(0, Math.min(255, data[p + 1] + off)) | 0
      const b = Math.max(0, Math.min(255, data[p + 2] + off)) | 0
      out[y * w + x] = nearest(r, g, b)
    }
  }
  return out
}

export type GifResult = { blob: Blob; frames: number; w: number; h: number }

export type Pixels = { data: Uint8ClampedArray; w: number; h: number }

export async function framePixels(node: HTMLElement, setT: (t: number) => void, t: number, scale = 1, cardW = 1080): Promise<Pixels> {
  setT(t)
  await nextPaint()
  const blob = await cardBlob(node, 'transparent')
  const bmp = await createImageBitmap(blob)
  // cardBlob returns twice the card's pixels and the preview may be scaled by CSS,
  // so size the canvas from the card's authored width and the requested fraction
  const targetW = Math.max(2, Math.round(cardW * scale))
  const cv = document.createElement('canvas')
  cv.width = targetW
  cv.height = Math.max(2, Math.round((bmp.height / bmp.width) * targetW))
  const ctx = cv.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('canvas unavailable')
  ctx.drawImage(bmp, 0, 0, cv.width, cv.height)
  const { data } = ctx.getImageData(0, 0, cv.width, cv.height)
  bmp.close()
  return { data, w: cv.width, h: cv.height }
}

/**
 * Rasterises the card at N points on the timeline and encodes a looping GIF.
 * `setT` drives the same progress value the preview animation uses, so the
 * recording is deterministic rather than a screen capture.
 *
 * One palette is built from the finished card and reused for every frame. A
 * palette per frame makes the flat fields shift colour from frame to frame,
 * which reads as flicker once the GIF loops; a single table does not.
 */
export async function recordGif(
  node: HTMLElement,
  setT: (t: number) => void,
  frames: number,
  delayMs: number,
  _background: string,
  onProgress?: (done: number, total: number) => void,
  holdMs = 2000,
  scale = 1,
  cardW = 1080,
): Promise<GifResult> {
  const last = await framePixels(node, setT, 1, scale, cardW)
  const palette = quantize(last.data, 256, { format: 'rgb565' })
  const gif = GIFEncoder()
  let w = last.w
  let h = last.h

  const write = (pixels: Pixels, delay: number) => {
    const index = ditherToPalette(pixels.data, pixels.w, pixels.h, palette)
    gif.writeFrame(index, pixels.w, pixels.h, { palette, delay })
  }

  for (let i = 0; i < frames; i++) {
    const pixels = await framePixels(node, setT, frames === 1 ? 1 : i / (frames - 1), scale, cardW)
    w = pixels.w
    h = pixels.h
    write(pixels, delayMs)
    onProgress?.(i + 1, frames)
  }
  setT(1)
  // one held frame with a long delay: same rest for the eye, a fraction of the bytes
  if (holdMs > 0) {
    await nextPaint()
    write(await framePixels(node, setT, 1, scale, cardW), holdMs)
  }
  gif.finish()
  const bytes = gif.bytes()
  return {
    blob: new Blob([bytes as unknown as BlobPart], { type: 'image/gif' }),
    frames: frames + (holdMs > 0 ? 1 : 0),
    w,
    h,
  }
}
