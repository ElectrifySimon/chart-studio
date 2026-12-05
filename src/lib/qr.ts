/**
 * QR images arrive either as white modules on transparency (brand kit) or as
 * black modules on a white square (anything from a generator). The card only
 * wants the first kind: a white mark with a transparent ground, so it sits on
 * the artwork instead of punching a white hole in it.
 *
 * Anything with a light border is treated as ink on paper and rebuilt as a
 * white mask: alpha follows darkness, colour is forced to white.
 */
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('image could not be read'))
    img.src = src
  })
}

export async function toWhiteQr(dataUrl: string): Promise<string> {
  try {
    const img = await loadImage(dataUrl)
    const w = img.naturalWidth || 1
    const h = img.naturalHeight || 1
    const cv = document.createElement('canvas')
    cv.width = w
    cv.height = h
    const ctx = cv.getContext('2d', { willReadFrequently: true })
    if (!ctx) return dataUrl
    ctx.drawImage(img, 0, 0)
    const frame = ctx.getImageData(0, 0, w, h)
    const d = frame.data
    const lum = (i: number) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]

    // median luminance of the border tells us what the ground is
    const edge: number[] = []
    const step = Math.max(1, Math.floor(w / 60))
    for (let x = 0; x < w; x += step) {
      edge.push(lum(x * 4))
      edge.push(lum(((h - 1) * w + x) * 4))
    }
    for (let y = 0; y < h; y += step) {
      edge.push(lum((y * w) * 4))
      edge.push(lum((y * w + w - 1) * 4))
    }
    edge.sort((a, b) => a - b)
    const ground = edge[Math.floor(edge.length / 2)]
    if (ground < 110) return dataUrl // already a light mark on a dark or clear ground

    for (let i = 0; i < d.length; i += 4) {
      const l = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255
      const a = Math.max(0, Math.min(1, 1 - l))
      d[i] = 255
      d[i + 1] = 255
      d[i + 2] = 255
      d[i + 3] = Math.round(a * 255)
    }
    ctx.putImageData(new ImageData(d, w, h), 0, 0)
    return cv.toDataURL('image/png')
  } catch {
    return dataUrl
  }
}
