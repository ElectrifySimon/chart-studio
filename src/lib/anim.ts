import { cardBlob } from './export'

/** Resolves after React commits and the DOM settles; never relies on rAF alone. */
function nextPaint(): Promise<void> {
  return new Promise((resolve) => {
    let done = false
    const finish = () => { if (!done) { done = true; resolve() } }
    requestAnimationFrame(finish)
    setTimeout(finish, 40)
  })
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

async function frameBitmap(node: HTMLElement, background: string) {
  const blob = await cardBlob(node, background)
  return createImageBitmap(blob)
}

/* ---------------------------------------------------------------- video -- */

export type VideoResult = { blob: Blob; ext: 'mp4' | 'webm'; frames: number }

const MIMES: { mime: string; ext: 'mp4' | 'webm' }[] = [
  { mime: 'video/mp4;codecs=avc1.42E01E', ext: 'mp4' },
  { mime: 'video/mp4', ext: 'mp4' },
  { mime: 'video/webm;codecs=vp9', ext: 'webm' },
  { mime: 'video/webm;codecs=vp8', ext: 'webm' },
  { mime: 'video/webm', ext: 'webm' },
]

/** Chrome records MP4 straight from a canvas stream; anything else falls back to WebM. */
export async function recordVideo(
  node: HTMLElement,
  setT: (t: number) => void,
  frames: number,
  fps: number,
  background: string,
  onProgress?: (done: number, total: number) => void,
  holdFrames = 24,
): Promise<VideoResult> {
  const pick = MIMES.find((m) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m.mime))
  if (!pick) throw new Error('this browser cannot record video')

  const first = await frameBitmap(node, background)
  const w = first.width
  const h = first.height
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  const ctx = cv.getContext('2d')
  if (!ctx) throw new Error('canvas unavailable')
  first.close()

  // Capture first, record second. Snapshotting the DOM costs a few hundred
  // milliseconds a frame, and MediaRecorder timestamps by wall clock, so
  // recording while capturing would stretch a 2 second clip to 30.
  const stills: Blob[] = []
  for (let i = 0; i < frames; i++) {
    setT(frames === 1 ? 1 : i / (frames - 1))
    await nextPaint()
    stills.push(await cardBlob(node, background))
    onProgress?.(i + 1, frames)
  }

  const stream = cv.captureStream(fps)
  const rec = new MediaRecorder(stream, { mimeType: pick.mime, videoBitsPerSecond: 12_000_000 })
  const chunks: BlobPart[] = []
  rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data) }
  const stopped = new Promise<void>((r) => { rec.onstop = () => r() })
  rec.start()

  const step = 1000 / fps
  for (const still of stills) {
    const at = performance.now()
    const bmp = await createImageBitmap(still)
    ctx.drawImage(bmp, 0, 0, w, h)
    bmp.close()
    await sleep(Math.max(0, step - (performance.now() - at)))
  }
  // Redraw the last frame a few times so the encoder sees the finished card
  // rather than stopping on the last letter typed.
  const lastBmp = await createImageBitmap(stills[stills.length - 1])
  for (let i = 0; i < holdFrames; i++) {
    ctx.drawImage(lastBmp, 0, 0, w, h)
    await sleep(step)
  }
  lastBmp.close()
  rec.stop()
  await stopped
  stream.getTracks().forEach((t) => t.stop())

  return { blob: new Blob(chunks, { type: pick.mime.split(';')[0] }), ext: pick.ext, frames }
}

/* ----------------------------------------------------------------- webp -- */

function chunk(tag: string, payload: Uint8Array): Uint8Array {
  const pad = payload.length % 2
  const out = new Uint8Array(8 + payload.length + pad)
  const dv = new DataView(out.buffer)
  for (let i = 0; i < 4; i++) out[i] = tag.charCodeAt(i)
  dv.setUint32(4, payload.length, true)
  out.set(payload, 8)
  return out
}

function u24(v: number): Uint8Array {
  return new Uint8Array([v & 255, (v >> 8) & 255, (v >> 16) & 255])
}

/** Pulls the VP8 or VP8L sub-chunk out of a single-frame WebP file. */
function framePayload(buf: ArrayBuffer): Uint8Array {
  const bytes = new Uint8Array(buf)
  let off = 12
  while (off + 8 <= bytes.length) {
    const tag = String.fromCharCode(bytes[off], bytes[off + 1], bytes[off + 2], bytes[off + 3])
    const size = new DataView(bytes.buffer).getUint32(off + 4, true)
    if (tag === 'VP8 ' || tag === 'VP8L') {
      return bytes.slice(off, off + 8 + size + (size % 2))
    }
    off += 8 + size + (size % 2)
  }
  throw new Error('no VP8 payload in the encoded frame')
}

/**
 * Animated WebP, assembled from per-frame canvas encodes. Browsers can encode a
 * still WebP but not a container, so the ANMF chunks are written here.
 */
export async function recordWebp(
  node: HTMLElement,
  setT: (t: number) => void,
  frames: number,
  delayMs: number,
  background: string,
  onProgress?: (done: number, total: number) => void,
  holdFrames = 12,
  scale = 1,
  cardW = 1080,
): Promise<{ blob: Blob; frames: number; w: number; h: number }> {
  const first = await frameBitmap(node, background)
  const w = Math.round(cardW * scale)
  const h = Math.round((first.height / first.width) * w)
  first.close()

  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  const ctx = cv.getContext('2d')
  if (!ctx) throw new Error('canvas unavailable')

  const anmfs: Uint8Array[] = []
  let lastPayload: Uint8Array | null = null
  const push = (payload: Uint8Array) => {
    const head = new Uint8Array(16)
    head.set(u24(0), 0)
    head.set(u24(0), 3)
    head.set(u24(w - 1), 6)
    head.set(u24(h - 1), 9)
    head.set(u24(delayMs), 12)
    head[15] = 0
    const body = new Uint8Array(head.length + payload.length)
    body.set(head, 0)
    body.set(payload, head.length)
    anmfs.push(chunk('ANMF', body))
  }
  for (let i = 0; i < frames; i++) {
    setT(frames === 1 ? 1 : i / (frames - 1))
    await nextPaint()
    const bmp = await frameBitmap(node, background)
    ctx.drawImage(bmp, 0, 0, w, h)
    bmp.close()
    const still = await new Promise<Blob>((resolve, reject) => {
      cv.toBlob((b) => (b ? resolve(b) : reject(new Error('webp encode failed'))), 'image/webp', 0.95)
    })
    const payload = framePayload(await still.arrayBuffer())
    lastPayload = payload
    push(payload)
    onProgress?.(i + 1, frames)
  }
  // A quarter of the run is the finished card, held.
  if (lastPayload) for (let i = 0; i < holdFrames; i++) push(lastPayload)

  const vp8x = new Uint8Array(10)
  vp8x[0] = 0x02 | 0x10 // animation + alpha
  vp8x.set(u24(w - 1), 4)
  vp8x.set(u24(h - 1), 7)
  const anim = new Uint8Array(6) // background colour zero, loop forever
  const parts = [chunk('VP8X', vp8x), chunk('ANIM', anim), ...anmfs]
  const bodyLen = parts.reduce((n, p) => n + p.length, 0)
  const out = new Uint8Array(12 + bodyLen)
  const dv = new DataView(out.buffer)
  out.set([0x52, 0x49, 0x46, 0x46], 0) // RIFF
  dv.setUint32(4, 4 + bodyLen, true)
  out.set([0x57, 0x45, 0x42, 0x50], 8) // WEBP
  let off = 12
  for (const p of parts) { out.set(p, off); off += p.length }

  return { blob: new Blob([out], { type: 'image/webp' }), frames, w, h }
}
