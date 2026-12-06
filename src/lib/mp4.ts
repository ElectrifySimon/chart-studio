import { Muxer, ArrayBufferTarget } from 'mp4-muxer'
import { framePixels, nextPaint } from './gif'

export type Mp4Result = { blob: Blob; frames: number; w: number; h: number; durationMs: number }

/** Codecs tried in order: Baseline 4.0 covers 1080 by 1350 at 30 fps, Main and High as fallbacks. */
const CODECS = [
  'avc1.420028', 'avc1.4d0028', 'avc1.640028', 'avc1.42E028', // levels 4.0, 1080 wide and under
  'avc1.420033', 'avc1.4d0033', 'avc1.640033',                // level 5.1, up to 1920 wide
]

async function pickCodec(w: number, h: number, fps: number): Promise<string> {
  if (typeof VideoEncoder === 'undefined') {
    throw new Error('this browser has no WebCodecs encoder')
  }
  for (const codec of CODECS) {
    try {
      const support = await VideoEncoder.isConfigSupported({ codec, width: w, height: h, bitrate: 6_000_000, framerate: fps })
      if (support.supported) return codec
    } catch {
      // an unknown codec string throws rather than returning unsupported
    }
  }
  throw new Error('no H.264 encoder available')
}

/**
 * Rasterises the card at N points on the timeline and encodes an H.264 MP4.
 * `setT` drives the same progress value the preview uses, so the file is a
 * deterministic render rather than a screen recording, and it plays anywhere
 * a video plays: LinkedIn, PowerPoint, a phone.
 */
export async function recordMp4(
  node: HTMLElement,
  setT: (t: number) => void,
  frames: number,
  fps: number,
  _background: string,
  onProgress?: (done: number, total: number) => void,
  holdMs = 2000,
  scale = 1,
  cardW = 1080,
): Promise<Mp4Result> {
  const first = await framePixels(node, setT, 0, scale, cardW)
  const w = Math.min(1920, first.w) - (Math.min(1920, first.w) % 2)
  const h = Math.round((first.h / first.w) * w) - (Math.round((first.h / first.w) * w) % 2)
  const codec = await pickCodec(w, h, fps)

  const target = new ArrayBufferTarget()
  const muxer = new Muxer({
    target,
    video: { codec: 'avc', width: w, height: h, frameRate: fps },
    fastStart: 'in-memory',
  })

  let failed: Error | null = null
  const encoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (e) => { failed = e },
  })
  encoder.configure({ codec, width: w, height: h, bitrate: 6_000_000, framerate: fps, latencyMode: 'quality' })

  const frameUs = Math.round(1_000_000 / fps)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas unavailable')

  const push = async (index: number, pixels: { data: Uint8ClampedArray; w: number; h: number }) => {
    if (failed) throw failed
    const img = new ImageData(new Uint8ClampedArray(pixels.data), pixels.w, pixels.h)
    ctx.putImageData(img, 0, 0)
    const frame = new VideoFrame(canvas, { timestamp: index * frameUs, duration: frameUs })
    encoder.encode(frame, { keyFrame: index % fps === 0 })
    frame.close()
    // let the encoder drain rather than queueing every frame in memory
    if (encoder.encodeQueueSize > 8) {
      await new Promise((r) => setTimeout(r, 4))
    }
  }

  let index = 0
  for (let i = 0; i < frames; i++) {
    const t = frames === 1 ? 1 : i / (frames - 1)
    const pixels = await framePixels(node, setT, t, scale, cardW)
    await push(index++, pixels)
    onProgress?.(i + 1, frames)
  }
  setT(1)
  // hold the finished card, so the last frame lingers the way the GIF's tail does
  if (holdMs > 0) {
    await nextPaint()
    const still = await framePixels(node, setT, 1, scale, cardW)
    const held = Math.round((holdMs / 1000) * fps)
    for (let i = 0; i < held; i++) await push(index++, still)
  }
  setT(1)

  await encoder.flush()
  encoder.close()
  if (failed) throw failed
  muxer.finalize()

  const blob = new Blob([target.buffer], { type: 'video/mp4' })
  return { blob, frames: index, w, h, durationMs: Math.round((index / fps) * 1000) }
}
