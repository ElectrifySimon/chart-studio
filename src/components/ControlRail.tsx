import { useMemo } from 'react'
import { contrast } from '../lib/theme'
import { ACCENTS, EFFECTS, FONTS, FORMATS, GROUNDS, type Card, type Format, type Sealed } from '../lib/types'

const words = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0)

function Field(props: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="field">
      <span>{props.label}</span>
      {props.children}
      {props.hint ? <em className="hint">{props.hint}</em> : null}
    </label>
  )
}

export function ControlRail(props: {
  card: Card
  sealed: Sealed
  set: (patch: Partial<Card>) => void
}) {
  const { card, sealed, set } = props

  const warnings = useMemo(() => {
    const out: string[] = []
    if (words(card.headline) > 20) out.push('Headline is ' + words(card.headline) + ' words, over the 20 a card holds')
    if (!/\\(\\d{4}\\)/.test(card.source)) out.push('Source has no year in brackets')
    if (!/GW|MW|TWh|GWh|%|USD|EUR|\\$/.test(card.unit)) out.push('Unit line has no unit')
    if (contrast(card.ink, card.bg) < 4.5) out.push('Ink on ground is ' + contrast(card.ink, card.bg).toFixed(1) + ':1, under 4.5')
    if (contrast(card.accent, card.bg) < 3) out.push('Accent is ' + contrast(card.accent, card.bg).toFixed(1) + ':1 on the ground, under 3')
    return out
  }, [card])

  return (
    <aside className="rail">
      <div className="group">
        <h2>Content</h2>
        <Field label="Kicker"><input value={card.kicker} onChange={(e) => set({ kicker: e.target.value })} /></Field>
        <Field label={'Headline (' + words(card.headline) + ' words)'}>
          <textarea rows={4} value={card.headline} onChange={(e) => set({ headline: e.target.value })} />
        </Field>
        <Field label="Unit line"><input value={card.unit} onChange={(e) => set({ unit: e.target.value })} /></Field>
        <Field label="Source"><input value={card.source} onChange={(e) => set({ source: e.target.value })} /></Field>
        <Field label="Date"><input value={card.date} onChange={(e) => set({ date: e.target.value })} /></Field>
        <Field label="Byline"><input value={card.who} onChange={(e) => set({ who: e.target.value })} /></Field>
        <Field label="Where"><input value={card.where} onChange={(e) => set({ where: e.target.value })} /></Field>
      </div>

      <div className="group">
        <h2>Type</h2>
        <Field label="Family">
          <select value={card.font} onChange={(e) => set({ font: e.target.value as Card['font'] })}>
            {FONTS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
          </select>
        </Field>
        <Field label={'Headline size ' + card.headlineScale.toFixed(2) + 'x'}>
          <input type="range" min={0.7} max={1.4} step={0.02} value={card.headlineScale}
            onChange={(e) => set({ headlineScale: Number(e.target.value) })} />
        </Field>
      </div>

      <div className="group">
        <h2>Colour</h2>
        <Field label="Accent">
          <input type="color" value={card.accent} onChange={(e) => set({ accent: e.target.value })} />
          <div className="swatches">
            {ACCENTS.map((a) => (
              <button key={a} className="swatch" style={{ background: a }} onClick={() => set({ accent: a })} aria-label={a} />
            ))}
          </div>
        </Field>
        <Field label="Ground">
          <input type="color" value={card.bg} onChange={(e) => set({ bg: e.target.value })} />
          <div className="swatches">
            {GROUNDS.map((g) => (
              <button key={g} className="swatch" style={{ background: g }} onClick={() => set({ bg: g })} aria-label={g} />
            ))}
          </div>
        </Field>
        <Field label="Ink">
          <input type="color" value={card.ink} onChange={(e) => set({ ink: e.target.value })} />
        </Field>
        <Field label="Ground texture">
          <select value={card.effect} onChange={(e) => set({ effect: e.target.value as Card['effect'] })}>
            {EFFECTS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
          </select>
        </Field>
        <label className="row">
          <input type="checkbox" checked={card.showGrid} onChange={(e) => set({ showGrid: e.target.checked })} />
          Gridlines
        </label>
        <Field label="Head readout">
          <select value={card.headPill} onChange={(e) => set({ headPill: e.target.value as Card['headPill'] })}>
            <option value="year-value">Year and value</option>
            <option value="value">Value only</option>
            <option value="none">None</option>
          </select>
        </Field>
      </div>

      <div className="group">
        <h2>Format</h2>
        <div className="seg">
          {FORMATS.map((f) => (
            <button key={f.id} aria-pressed={card.format === f.id} onClick={() => set({ format: f.id as Format })}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="group">
        <h2>Sealed data</h2>
        <div className="sealed">
          <div><span>Figure</span><b>{sealed.id}</b></div>
          <div><span>Chart</span><b>{sealed.chartType}</b></div>
          <div><span>Points</span><b>{sealed.series.length}</b></div>
          <div><span>X</span><b>{sealed.x.min} to {sealed.x.max}</b></div>
          <div><span>Hash</span><b>{sealed.hash.slice(0, 10)}</b></div>
        </div>
        <em className="hint">Read only. The numbers arrive with the file and the studio refuses a changed series.</em>
      </div>

      {warnings.length ? (
        <div className="group warns">
          <h2>Checks</h2>
          <ul>{warnings.map((w) => <li key={w}>{w}</li>)}</ul>
        </div>
      ) : (
        <div className="group warns ok"><h2>Checks</h2><p>Title, unit, source and contrast all pass.</p></div>
      )}
    </aside>
  )
}
