import { useMemo } from 'react'
import { contrast } from '../lib/theme'
import {
  ACCENTS, EFFECTS, FONTS, FORMATS, PALETTES,
  type BrandPlace, type Card, type Effect, type Format, type PaletteId, type Sealed,
} from '../lib/types'

const words = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0)

function Field(props: { label: string; children: React.ReactNode }) {
  return (
    <label className="field">
      <span>{props.label}</span>
      {props.children}
    </label>
  )
}

function Panel(props: { title: string; children: React.ReactNode; open?: boolean; meta?: string }) {
  return (
    <details className="panel" open={props.open}>
      <summary>
        <span>{props.title}</span>
        {props.meta ? <em>{props.meta}</em> : null}
      </summary>
      <div className="panel__body">{props.children}</div>
    </details>
  )
}

export function ControlRail(props: {
  card: Card
  sealed: Sealed
  set: (patch: Partial<Card>) => void
  onClose?: () => void
}) {
  const { card, sealed, set, onClose } = props

  const warnings = useMemo(() => {
    const out: string[] = []
    if (words(card.headline) > 20) out.push('Headline is ' + words(card.headline) + ' words, over the 20 a card holds')
    if (!/\(\d{4}\)/.test(card.source)) out.push('Source has no year in brackets')
    if (!/GW|MW|TWh|GWh|%|USD|EUR|\$/.test(card.unit)) out.push('Unit line has no unit')
    if (contrast(card.ink, card.bg) < 4.5) out.push('Ink on ground is ' + contrast(card.ink, card.bg).toFixed(1) + ':1, under 4.5')
    // amber on paper is the house pairing and reads at 1.7:1; only flag an accent that vanishes
    if (contrast(card.accent, card.bg) < 1.5) out.push('Accent is ' + contrast(card.accent, card.bg).toFixed(1) + ':1 on the ground, nearly invisible')
    return out
  }, [card])

  return (
    <aside className="rail" aria-label="Card editor">
      <div className="rail__head">
        <div>
          <h1>Card</h1>
          <p>{sealed.id}</p>
        </div>
        <button className="rail__close" onClick={onClose} aria-label="Close the editor">✕</button>
      </div>

      <Panel title="Content" open meta={words(card.headline) + ' words'}>
        <Field label="Kicker">
          <input
            value={card.kicker}
            onChange={(e) => set({ kicker: e.target.value })}
            disabled={card.showKicker === false}
            placeholder="no kicker"
          />
          <label className="check">
            <input
              type="checkbox"
              checked={card.showKicker !== false}
              onChange={(e) => set({ showKicker: e.target.checked })}
            />
            <span>Show kicker</span>
          </label>
        </Field>
        <Field label="Headline">
          <textarea rows={4} value={card.headline} onChange={(e) => set({ headline: e.target.value })} />
        </Field>
        <Field label="Unit line"><input value={card.unit} onChange={(e) => set({ unit: e.target.value })} /></Field>
        <Field label="Source"><input value={card.source} onChange={(e) => set({ source: e.target.value })} /></Field>
        <div className="row2">
        </div>
      </Panel>

      <Panel title="Type">
        <Field label="Family">
          <select value={card.font} onChange={(e) => set({ font: e.target.value as Card['font'] })}>
            {FONTS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
          </select>
        </Field>
        <Field label={'Headline ' + Math.round(44 * (card.headlineScale || 1)) + ' px'}>
          <input type="range" min={0.7} max={1.4} step={0.02} value={card.headlineScale}
            onChange={(e) => set({ headlineScale: Number(e.target.value) })} />
        </Field>
        <Field label={'Readout ' + Math.round(14 * (card.readoutScale || 1)) + ' px'}>
          <input type="range" min={0.8} max={2.4} step={0.02} value={card.readoutScale}
            onChange={(e) => set({ readoutScale: Number(e.target.value) })} />
        </Field>
        <Field label={'Unit line ' + Math.round(18 * (card.unitScale || 1)) + ' px'}>
          <input type="range" min={0.7} max={2} step={0.02} value={card.unitScale}
            onChange={(e) => set({ unitScale: Number(e.target.value) })} />
        </Field>
        <Field label={'Axis numbers ' + Math.round(13 * (card.axisScale || 1)) + ' px'}>
          <input type="range" min={0.7} max={4} step={0.02} value={card.axisScale}
            onChange={(e) => set({ axisScale: Number(e.target.value) })} />
        </Field>
        <Field label={'Reveal ' + Math.round(card.reveal || 8) + ' s'}>
          <input type="range" min={4} max={30} step={1} value={card.reveal || 8}
            onChange={(e) => set({ reveal: Number(e.target.value) })} />
        </Field>
      </Panel>

      <Panel title="Signature">
        <Field label="Name">
          <input value={card.brandName} placeholder="Your name"
            onChange={(e) => set({ brandName: e.target.value })} />
        </Field>
        <label className="check">
          <input type="checkbox" checked={card.brandMark} onChange={(e) => set({ brandMark: e.target.checked })} />
          <span>Ladder mark</span>
        </label>
        <Field label="Placement">
          <select value={card.brandPlace} onChange={(e) => set({ brandPlace: e.target.value as BrandPlace })}>
            <option value="header-right">Top, right</option>
            <option value="footer-right">Footer, right</option>
            <option value="none">Hidden</option>
          </select>
        </Field>
        <Field label="Hashtag">
          <input value={card.tags || ''} placeholder="#flexibility"
            onChange={(e) => set({ tags: e.target.value })} />
        </Field>
        <p className="hint">Hashtag sits {card.brandPlace === 'footer-right' ? 'top right' : 'bottom right'}.</p>
      </Panel>

      <Panel title="Palette">
        <Field label="Palette">
          <select
            value={card.palette}
            onChange={(e) => {
              const p = PALETTES.find((x) => x.id === (e.target.value as PaletteId))!
              set({ palette: p.id, bg: p.bg, ink: p.ink, accent: p.accent, effect: p.effect, showGrid: p.grid })
            }}
          >
            {PALETTES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </Field>
        <Field label="Texture">
          <select value={card.effect} onChange={(e) => set({ effect: e.target.value as Effect })}>
            {EFFECTS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
          </select>
        </Field>
        <Field label="Accent">
          <div className="swatches">
            {ACCENTS.map((a) => (
              <button key={a.hex} title={a.name} className={'swatch' + (card.accent.toLowerCase() === a.hex.toLowerCase() ? ' on' : '')}
                style={{ background: a.hex }} onClick={() => set({ accent: a.hex })} aria-label={'Accent ' + a.name} />
            ))}
            <input type="color" value={card.accent} onChange={(e) => set({ accent: e.target.value })} aria-label="Pick an accent" />
          </div>
        </Field>
        <div className="row2">
          <Field label="Ground"><input type="color" value={card.bg} onChange={(e) => set({ bg: e.target.value })} /></Field>
          <Field label="Ink"><input type="color" value={card.ink} onChange={(e) => set({ ink: e.target.value })} /></Field>
        </div>
        <label className="check">
          <input type="checkbox" checked={card.showGrid} onChange={(e) => set({ showGrid: e.target.checked })} />
          <span>Gridlines</span>
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={card.showYAxis !== false}
            onChange={(e) => set({ showYAxis: e.target.checked })}
          />
          <span>Y axis labels</span>
        </label>
        <Field label="Head readout">
          <select value={card.headPill} onChange={(e) => set({ headPill: e.target.value as Card['headPill'] })}>
            <option value="year-value">Year and value</option>
            <option value="value">Value only</option>
            <option value="none">None</option>
          </select>
        </Field>
      </Panel>

      <Panel title="Size">
        <div className="seg">
          {FORMATS.map((f) => (
            <button key={f.id} aria-pressed={card.format === f.id} onClick={() => set({ format: f.id as Format })}>
              {f.label}
            </button>
          ))}
        </div>
      </Panel>

      <Panel title="Sealed data">
        <dl className="sealed">
          <div><dt>Figure</dt><dd>{sealed.id}</dd></div>
          <div><dt>Chart</dt><dd>{sealed.chartType}</dd></div>
          <div>
            <dt>{sealed.chartType === 'sankey' ? 'Ribbons' : 'Points'}</dt>
            <dd>
              {sealed.chartType === 'sankey'
                ? (sealed.links || []).length
                : sealed.chartType === 'line-race'
                  ? (sealed.races || []).reduce((n, r) => n + r.points.length, 0)
                  : sealed.series.length}
            </dd>
          </div>
          <div><dt>Range</dt><dd>{sealed.x.min} to {sealed.x.max}</dd></div>
          <div><dt>Hash</dt><dd>{sealed.hash.slice(0, 10)}</dd></div>
        </dl>
        <p className="note">Read only. The numbers arrive with the file and the studio refuses a changed series.</p>
      </Panel>

      <Panel title={warnings.length ? 'Checks, ' + warnings.length : 'Checks'} open={warnings.length > 0}
        meta={warnings.length ? 'to fix' : 'pass'}>
        {warnings.length ? (
          <ul className="warns">{warnings.map((w) => <li key={w}>{w}</li>)}</ul>
        ) : (
          <p className="note ok">Title, unit, source and contrast all pass.</p>
        )}
      </Panel>
    </aside>
  )
}
