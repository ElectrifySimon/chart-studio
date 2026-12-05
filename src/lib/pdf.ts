import { jsPDF } from 'jspdf'

export type Jpeg = { data: string; w: number; h: number }

/** PNG blob from the card renderer into a JPEG data URL small enough for a PDF page. */
export async function blobToJpeg(blob: Blob, w: number, h: number): Promise<Jpeg> {
  const url = URL.createObjectURL(blob)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const canvas = document.createElement('canvas')
    // 1.5x the export size is enough for a document a phone will read full screen,
    // and keeps a nine-slide carousel under a few megabytes
    canvas.width = Math.round(w * 1.5)
    canvas.height = Math.round(h * 1.5)
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('2d context unavailable')
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    return { data: canvas.toDataURL('image/jpeg', 0.92), w: canvas.width, h: canvas.height }
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** One page per slide, page size in points matching the card's aspect ratio. */
export function jpegsToPdf(pages: Jpeg[], w: number, h: number): Blob {
  const doc = new jsPDF({ orientation: h > w ? 'portrait' : 'landscape', unit: 'pt', format: [w, h], compress: true })
  pages.forEach((p, i) => {
    if (i > 0) doc.addPage([w, h], h > w ? 'portrait' : 'landscape')
    doc.addImage(p.data, 'JPEG', 0, 0, w, h)
  })
  return doc.output('blob')
}
