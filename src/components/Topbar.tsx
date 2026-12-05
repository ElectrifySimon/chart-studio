import { useEffect, useRef, useState } from 'react'

export type ExportKind = 'png' | 'copy' | 'gif' | 'webp' | 'pdf'

const EXPORTS: { id: ExportKind; label: string; note: string }[] = [
  { id: 'png', label: 'PNG, 2x', note: 'exact size, deck and feed' },
  { id: 'copy', label: 'Copy image', note: 'to the clipboard' },
  { id: 'gif', label: 'GIF', note: 'the reveal, looping' },
  { id: 'webp', label: 'WebP', note: 'smaller than the GIF' },
  { id: 'pdf', label: 'PDF', note: 'one page, print size' },
]

export function Topbar(props: {
  onOpen: (f: File) => void
  onReplay: () => void
  onExport: (kind: ExportKind) => void
  busy: boolean
  docName: string
}) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const away = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false)
    }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', away)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', away)
      document.removeEventListener('keydown', esc)
    }
  }, [open])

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
        <label className="btn">
          Open
          <input
            type="file"
            accept="application/json,.json"
            style={{ display: 'none' }}
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) props.onOpen(f)
              e.currentTarget.value = ''
            }}
          />
        </label>

        <button className="btn replay" onClick={props.onReplay} disabled={props.busy}>Replay</button>

        <div className="pop" ref={box}>
          <button
            className="btn primary"
            aria-expanded={open}
            aria-haspopup="menu"
            onClick={() => setOpen((v) => !v)}
            disabled={props.busy}
          >
            Export
            <span className="caret" aria-hidden="true">▾</span>
          </button>
          {open ? (
            <div className="pop__menu" role="menu">
              {EXPORTS.map((e) => (
                <button
                  key={e.id}
                  role="menuitem"
                  className="pop__item"
                  onClick={() => { setOpen(false); props.onExport(e.id) }}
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
