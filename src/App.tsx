import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ControlRail } from './components/ControlRail'
import type { ExportKind } from './components/Topbar'
import { Stage } from './components/Stage'
import { Topbar, type LibraryEntry } from './components/Topbar'
import { FigureCard } from './modes/FigureCard'
import { cardBlob, copyPng, downloadBlob } from './lib/export'
import { blobToJpeg, jpegsToPdf, type Jpeg } from './lib/pdf'
import { recordGif } from './lib/gif'
import { recordMp4 } from './lib/mp4'
import { recordWebp } from './lib/anim'
import { cardFrom, loadFigure, readFigure } from './lib/figure'
import { slug } from './lib/format'
import { SEED } from './lib/seed'
import { loadSaved, save } from './lib/store'
import { revealFor, revealMs } from './lib/timeline'
import { DIMS, type Card, type FigureDoc } from './lib/types'

const mb = (n: number) => (n / 1048576).toFixed(1) + ' MB'

function countSealed(s: { chartType: string; series: unknown[]; frames?: unknown[]; links?: unknown[] }): string {
  if (s.chartType === 'race') return String((s.frames || []).length) + ' steps'
  if (s.chartType === 'sankey') return String((s.links || []).length) + ' ribbons'
  return String(s.series.length) + ' points'
}

function App() {
  // a link can carry a figure, which beats whatever this browser last saved
  const linked = useMemo(() => new URLSearchParams(location.search).get('fig'), [])
  const saved = useMemo(() => (linked ? null : loadSaved()), [linked])
  const [doc, setDoc] = useState<FigureDoc>(saved?.doc ?? SEED)
  const [card, setCard] = useState<Card>(saved?.card ?? cardFrom(SEED))
  const [t, setT] = useState(1)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState('')
  const [panel, setPanel] = useState(false)
  const [library, setLibrary] = useState<LibraryEntry[]>([])
  const node = useRef<HTMLDivElement>(null)
  const raf = useRef(0)
  const dims = DIMS[card.format]

  useEffect(() => { save(doc, card) }, [doc, card])

  // the studio lists whatever figures ship beside it
  useEffect(() => {
    fetch('figures/index.json', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : []))
      .then((list: LibraryEntry[]) => setLibrary(Array.isArray(list) ? list : []))
      .catch(() => setLibrary([]))
  }, [card.reveal])

  const replay = useCallback(() => {
    cancelAnimationFrame(raf.current)
    if (document.hidden) { setT(1); return }
    const start = performance.now()
    const loop = (now: number) => {
      const p = Math.min(1, (now - start) / revealMs(card.reveal))
      setT(p)
      if (p < 1) raf.current = requestAnimationFrame(loop)
    }
    setT(0)
    raf.current = requestAnimationFrame(loop)
  }, [card.reveal])

  const openPath = useCallback(async (path: string) => {
    setBusy(true)
    try {
      const r = await fetch(path, { cache: 'no-store' })
      if (!r.ok) throw new Error('nothing at ' + path)
      const next = await readFigure(await r.text())
      setDoc(next)
      setCard(cardFrom(next))
      setToast('Opened ' + next.sealed.id + ', ' + countSealed(next.sealed) + ' sealed')
    } catch (e) {
      setToast('Refused: ' + (e instanceof Error ? e.message : String(e)))
    } finally {
      setBusy(false)
    }
  }, [])

  useEffect(() => { if (linked) void openPath(linked) }, [linked, openPath])

  function saveCard() {
    const out: FigureDoc = { ...doc, card }
    downloadBlob(
      new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' }),
      doc.sealed.id + '.json',
    )
    setToast('Saved ' + doc.sealed.id + '.json with this card design')
  }

  useEffect(() => { replay() }, [card.format, card.reveal, doc.sealed.id, replay])
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(id)
  }, [toast])

  const set = (patch: Partial<Card>) => setCard((prev) => ({ ...prev, ...patch }))

  const base = useMemo(
    () => new Date().toISOString().slice(0, 10) + '-' + slug(card.headline || doc.sealed.id),
    [card.headline, doc.sealed.id],
  )

  async function open(file: File) {
    setBusy(true)
    try {
      const next = await loadFigure(file)
      setDoc(next)
      setCard(cardFrom(next))
      setToast('Opened ' + next.sealed.id + ', ' + countSealed(next.sealed) + ' sealed')
    } catch (err) {
      setToast('Refused: ' + (err instanceof Error ? err.message : String(err)))
    } finally {
      setBusy(false)
    }
  }

  // dropping a figure anywhere on the window opens it
  useEffect(() => {
    const over = (e: DragEvent) => { e.preventDefault() }
    const drop = (e: DragEvent) => {
      e.preventDefault()
      const f = e.dataTransfer?.files?.[0]
      if (f) open(f)
    }
    window.addEventListener('dragover', over)
    window.addEventListener('drop', drop)
    return () => {
      window.removeEventListener('dragover', over)
      window.removeEventListener('drop', drop)
    }
  }, [])

  async function onPng() {
    if (!node.current) return
    setBusy(true); setT(1)
    try {
      const blob = await cardBlob(node.current, card.bg)
      downloadBlob(blob, base + '.png')
      setToast('PNG saved at ' + dims.w * 2 + ' x ' + dims.h * 2)
    } finally { setBusy(false) }
  }

  async function onCopy() {
    if (!node.current) return
    setBusy(true); setT(1)
    try {
      const blob = await cardBlob(node.current, card.bg)
      const ok = await copyPng(blob)
      if (!ok) downloadBlob(blob, base + '.png')
      setToast(ok ? 'Image copied' : 'Clipboard blocked, downloaded instead')
    } finally { setBusy(false) }
  }

  async function onGif() {
    if (!node.current) return
    setBusy(true)
    try {
      const fps = 25
      const frames = Math.round((revealMs(card.reveal) / 1000) * fps)
      const r = await recordGif(node.current, setT, frames, Math.round(1000 / fps), card.bg, (d, total) => setToast('GIF ' + d + '/' + total), 2200, frames > 320 ? 0.7 : 0.8, dims.w)
      downloadBlob(r.blob, base + '.gif')
      setToast('GIF saved, ' + r.frames + ' frames, ' + mb(r.blob.size) + ', ' + r.w + ' x ' + r.h)
    } catch (err) { setToast('GIF failed: ' + (err instanceof Error ? err.message : String(err))) }
    finally { setBusy(false); setT(1) }
  }

  async function onWebp() {
    if (!node.current) return
    setBusy(true)
    try {
      const fps = 30
      const frames = Math.round((revealMs(card.reveal) / 1000) * fps)
      const r = await recordWebp(node.current, setT, frames, Math.round(1000 / fps), card.bg, (d, total) => setToast('WebP ' + d + '/' + total), fps, 0.75, dims.w)
      downloadBlob(r.blob, base + '.webp')
      setToast('WebP saved, ' + r.frames + ' frames, ' + mb(r.blob.size) + ', ' + r.w + ' x ' + r.h)
    } catch (err) { setToast('WebP failed: ' + (err instanceof Error ? err.message : String(err))) }
    finally { setBusy(false); setT(1) }
  }

  async function onMp4() {
    if (!node.current) return
    setBusy(true)
    try {
      const fps = 30
      const frames = Math.round((revealMs(card.reveal) / 1000) * fps)
      const r = await recordMp4(node.current, setT, frames, fps, card.bg, (d, total) => setToast('MP4 ' + d + '/' + total), 2000, 1, dims.w)
      downloadBlob(r.blob, base + '.mp4')
      setToast('MP4 saved, ' + r.frames + ' frames, ' + mb(r.blob.size) + ', ' + r.w + ' x ' + r.h + ', ' + (r.durationMs / 1000).toFixed(1) + ' s')
    } catch (err) { setToast('MP4 failed: ' + (err instanceof Error ? err.message : String(err))) }
    finally { setBusy(false); setT(1) }
  }

  async function onPdf() {
    if (!node.current) return
    setBusy(true); setT(1)
    try {
      const blob = await cardBlob(node.current, card.bg)
      const page: Jpeg = await blobToJpeg(blob, dims.w, dims.h)
      downloadBlob(jpegsToPdf([page], dims.w, dims.h), base + '.pdf')
      setToast('PDF saved')
    } catch (err) { setToast('PDF failed: ' + (err instanceof Error ? err.message : String(err))) }
    finally { setBusy(false) }
  }

  const onExport = (kind: ExportKind) => {
    if (kind === 'png') return void onPng()
    if (kind === 'copy') return void onCopy()
    if (kind === 'gif') return void onGif()
    if (kind === 'webp') return void onWebp()
    if (kind === 'mp4') return void onMp4()
    return void onPdf()
  }

  return (
    <div className="app">
      <Topbar
        docName={doc.sealed.id}
        busy={busy}
        library={library}
        current={doc.sealed.id}
        onOpenFile={open}
        onOpenFigure={(f) => void openPath(f)}
        onSave={saveCard}
        onReplay={replay}
        onExport={onExport}
      />
      <main className={'main' + (panel ? ' panel-open' : '')}>
        <section className="stage-wrap">
          <Stage w={dims.w} h={dims.h}>
            <div ref={node} className="export-node">
              <FigureCard sealed={doc.sealed} card={card} w={dims.w} h={dims.h} t={t} live />
            </div>
          </Stage>
        </section>
        <ControlRail card={card} sealed={doc.sealed} set={set} onClose={() => setPanel(false)} />
      </main>

      <div className="mobilebar">
        <button className="btn" onClick={() => setPanel(true)}>Edit card</button>
        <button className="btn" onClick={replay} disabled={busy}>Replay</button>
        <button className="btn primary" onClick={() => onExport('png')} disabled={busy}>PNG</button>
      </div>
      {panel ? <div className="scrim" onClick={() => setPanel(false)} /> : null}
      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  )
}

export default App
