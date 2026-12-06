import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export type ExportKind = 'png' | 'copy' | 'gif' | 'webp' | 'mp4' | 'pdf'

export type LibraryEntry = { id: string; title: string; file: string; points?: number }

const EXPORTS: { id: ExportKind; label: string; note: string }[] = [
  { id: 'png', label: 'PNG, 2x', note: 'exact size, deck and feed' },
  { id: 'copy', label: 'Copy image', note: 'to the clipboard' },
  { id: 'gif', label: 'GIF', note: 'the reveal, looping' },
  { id: 'webp', label: 'WebP', note: 'smaller than the GIF' },
  { id: 'mp4', label: 'MP4', note: 'the reveal, as video' },
  { id: 'pdf', label: 'PDF', note: 'one page, print size' },
]

/**
 * The menu lives in a portal on document.body. Anchored inside the top bar it would be
 * trapped by that bar's containing block, and on a phone an anchored popover runs off the
 * screen edge, so below 640 px it becomes a sheet pinned to the viewport.
 */
function Menu(props: {
  anchor: DOMRect
  wide?: boolean
  onClose: () => void
  children: React.ReactNode
}) {
  const box = useRef<HTMLDivElement>(null)
  const [style, setStyle] = useState<React.CSSProperties>({ visibility: 'hidden' })

  useEffect(() => {
    const place = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      if (vw <= 640) {
        // the phone layout has a fixed action bar: the sheet sits above it, never under it
        const bar = document.querySelector('.mobilebar')?.getBoundingClientRect().height ?? 0
        const bottom = Math.round(bar) + 12
        setStyle({ left: 10, right: 10, bottom, top: 'auto', width: 'auto', maxHeight: Math.max(220, Math.round((vh - bottom) * 0.72)) })
      } else {
        const width = props.wide ? 360 : 280
        const left = Math.min(props.anchor.right - width, vw - width - 12)
        setStyle({ top: props.anchor.bottom + 8, left: Math.max(12, left), width })
      }
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [props.anchor, props.wide])

  useEffect(() => {
    const away = (e: MouseEvent) => {
      const t = e.target as HTMLElement
      if (box.current?.contains(t)) return
      if (t.closest?.('.pop')) return
      props.onClose()
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') props.onClose()
    }
    document.addEventListener('mousedown', away)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', away)
      document.removeEventListener('keydown', esc)
    }
  }, [props.onClose])

  return createPortal(
    <div
      ref={box}
      className={'pop__menu' + (props.wide ? ' pop__menu--wide' : '')}
      style={style}
      role="menu"
    >
      {props.children}
    </div>,
    document.body,
  )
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
  const [menu, setMenu] = useState<'none' | 'open' | 'export'>('none')
  const openBtn = useRef<HTMLButtonElement>(null)
  const exportBtn = useRef<HTMLButtonElement>(null)

  const anchorOf = (el: HTMLElement | null) => el?.getBoundingClientRect() ?? new DOMRect(0, 0, 0, 0)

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
        <div className="pop">
          <button
            ref={openBtn}
            className="btn"
            aria-expanded={menu === 'open'}
            aria-haspopup="menu"
            onClick={() => setMenu((m) => (m === 'open' ? 'none' : 'open'))}
            disabled={props.busy}
          >
            Open
            <span className="caret" aria-hidden="true">▾</span>
          </button>
          {menu === 'open' ? (
            <Menu wide anchor={anchorOf(openBtn.current)} onClose={() => setMenu('none')}>
              <p className="pop__head">Figures on this studio</p>
              {props.library.length === 0 ? (
                <p className="pop__empty">No figures found yet.</p>
              ) : (
                props.library.map((f) => (
                  <button
                    key={f.id}
                    role="menuitem"
                    className={'pop__item' + (f.id === props.current ? ' is-current' : '')}
                    onClick={() => { setMenu('none'); props.onOpenFigure(f.file) }}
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
                    setMenu('none')
                  }}
                />
              </label>
            </Menu>
          ) : null}
        </div>

        <button className="btn" onClick={props.onSave} disabled={props.busy}>Save</button>
        <button className="btn replay" onClick={props.onReplay} disabled={props.busy}>Replay</button>

        <div className="pop">
          <button
            ref={exportBtn}
            className="btn primary"
            aria-expanded={menu === 'export'}
            aria-haspopup="menu"
            onClick={() => setMenu((m) => (m === 'export' ? 'none' : 'export'))}
            disabled={props.busy}
          >
            Export
            <span className="caret" aria-hidden="true">▾</span>
          </button>
          {menu === 'export' ? (
            <Menu anchor={anchorOf(exportBtn.current)} onClose={() => setMenu('none')}>
              {EXPORTS.map((e) => (
                <button
                  key={e.id}
                  role="menuitem"
                  className="pop__item"
                  onClick={() => { setMenu('none'); props.onExport(e.id) }}
                >
                  <b>{e.label}</b>
                  <span>{e.note}</span>
                </button>
              ))}
            </Menu>
          ) : null}
        </div>
      </div>
    </header>
  )
}
