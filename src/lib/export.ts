import { snapdom } from '@zumer/snapdom'

export async function cardBlob(node: HTMLElement, background: string, scale = 2): Promise<Blob> {
  await document.fonts.ready
  // snapdom multiplies by devicePixelRatio, so divide it out and then apply the
  // requested scale; the file is the card's pixel size times `scale`, whatever
  // screen it was exported on
  const dpr = window.devicePixelRatio || 1
  const shot = await snapdom(node, { scale: scale / dpr, backgroundColor: background })
  return shot.toBlob({ format: 'png' })
}

export async function copyPng(blob: Blob): Promise<boolean> {
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
    return true
  } catch {
    return false
  }
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}
