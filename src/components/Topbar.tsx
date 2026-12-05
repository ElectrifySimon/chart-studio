import { useEffect, useRef, useState } from 'react'

export type ExportKind = 'png' | 'copy' | 'gif' | 'webp' | 'pdf'

export type LibraryEntry = { id: string; title: string; file: string; points?: number }

const EXPORTS: { id: ExportKind; label: string; note: string }[] = [
  { id: 'png', label: 'PNG, 2x', note: 'exact size, deck and feed' },
  { id: 'copy', label: 'Copy image', note: 'to the clipboard' },
  { id: 'gif', label: 'GIF', note: 'the reveal, looping' },
  { id: 'webp', label: 'WebP', note: 'smaller than the GIF' },
  { id: 'pdf', label: 'PDF', note: 'one page, print size' },
]

function useAway(open: boolean, close: () => void) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const away = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) close()
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('mousedown', away)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', away)
      document.removeEventListener('keydown', esc)
    }
  }, [open, close])
  return box
}

export function Topbar(props: {
  onOpenFile: (f: File) => void
  onOpenFigure: (file: string) => void
  onSave: () => void
  onReplay: () => void
  onExport: (kind: ExportKind) => void
  library: LibraryEntry[]
  current: string
  busy: boolean
  docName: string
}) {
  const [exportOpen, setExportOpen] = useState(false)
  const [openOpen, setOpenOpen] = useState(false)
  const exportBox = useAway(exportOpen, () => setExportOpen(false))
  const openBox = useAway(openOpen, () => setOpenOpen(false))

  return (
    <header className="topbar">
      <div className="topbar__brand">
        <span className="topbar__mark" aria-hidden="true">
          <svg viewBox="0 0 100 100" width="18" height="18"><rect x="14" y="52" width="18" height="36" rx="5" fill="currentColor"/><rect x="41" y="30" width="18" height="58" rx="5" fill="currentColor"/><rect x="68" y="8" width="18" height="80" rx="5" fill="currentColor"/></svg>
        </span>
        <span className="topbar__name">Chart studio</span>
        <span className="topbar__build" title="build time">{__BUILD__}</span>
        <span className="topbar__doc">{props.docName || 'no figure open'}</span>
      </div>

      <div className="topbar__acts">
        <div className="pop" ref={openBox}>
          <button
            className="btn"
            aria-expanded={openOpen}
            aria-haspopup="menu"
            onClick={() => setOpenOpen((v) => !v)}
            disabled={props.busy}
          >
            Open
            <span className="caret" aria-hidden="true">▾</span>
          </button>
          {openOpen ? (
            <div className="pop__menu pop__menu--wide" role="menu">
              <p className="pop__head">Figures on this studio</p>
              {props.library.length === 0 ? (
                <p className="pop__empty">No figures found yet.</p>
              ) : (
                props.library.map((f) => (
                  <button
                    key={f.id}
                    role="menuitem"
                    className={'pop__item' + (f.id === props.current ? ' is-current' : '')}
                    onClick={() => { setOpenOpen(false); props.onOpenFigure(f.file) }}
                  >
                    <b>{f.title}</b>
                    <span>{f.id}{typeof f.points === 'number' ? ' · ' + f.points + ' points' : ''}</span>
                  </button>
                ))
              )}
              <label className="pop__item pop__item--file">
                <b>Choose a file</b>
                <span>any figure json from this machine</span>
                <input
                  type="file"
                  accept="application/json,.json"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    if (f) props.onOpenFile(f)
                    e.currentTarget.value = ''
                    setOpenOpen(false)
                  }}
                />
              </label>
            </div>
          ) : null}
        </div>

        <button className="btn" onClick={props.onSave} disabled={props.busy}>Save</button>
        <button className="btn replay" onClick={props.onReplay} disabled={props.busy}>Replay</button>

        <div className="pop" ref={exportBox}>
          <button
            className="btn primary"
            aria-expanded={exportOpen}
            aria-haspopup="menu"
            onClick={() => setExportOpen((v) => !v)}
            disabled={props.busy}
          >
            Export
            <span className="caret" aria-hidden="true">▾</span>
          </button>
          {exportOpen ? (
            <div className="pop__menu" role="menu">
              {EXPORTS.map((e) => (
                <button
                  key={e.id}
                  role="menuitem"
                  className="pop__item"
                  onClick={() => { setExportOpen(false); props.onExport(e.id) }}
                >
                  <b>{e.label}</b>
                  <span>{e.note}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  )
}
