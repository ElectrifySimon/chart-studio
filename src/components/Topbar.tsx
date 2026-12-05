export function Topbar(props: {
  onOpen: (f: File) => void
  onReplay: () => void
  onPng: () => void
  onCopy: () => void
  onGif: () => void
  onWebp: () => void
  onPdf: () => void
  busy: boolean
  docName: string
}) {
  return (
    <header className="topbar">
      <div className="topbar__brand">
        Chart studio
        <small>{props.docName || 'Open a figure file, adapt the card, export'}</small>
      </div>
      <div className="topbar__acts">
        <label className="btn">
          Open figure.json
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
        <button className="btn" onClick={props.onReplay} disabled={props.busy}>Replay</button>
        <button className="btn primary" onClick={props.onPng} disabled={props.busy}>PNG 2x</button>
        <button className="btn" onClick={props.onCopy} disabled={props.busy}>Copy</button>
        <button className="btn" onClick={props.onGif} disabled={props.busy}>GIF</button>
        <button className="btn" onClick={props.onWebp} disabled={props.busy}>WebP</button>
        <button className="btn" onClick={props.onPdf} disabled={props.busy}>PDF</button>
      </div>
    </header>
  )
}
