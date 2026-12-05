# Chart studio

A sealed chart, an editable card. Open a `<slug>.figure.json` produced by the chart kit,
adapt everything around the plot, export at exact size. The numbers cannot be edited here.

Built on the card-studio engine: same Stage, same timeline, same capture, GIF, WebP and PDF
paths, one mode instead of two families.

## What it does

- **Sealed data.** `figure.json` carries the series, axes, number format and a SHA-256 of the
  numbers. The studio hashes the series on load and refuses the file if it moved.
- **Editable card.** Kicker, headline, unit line, source, date, byline, accent, ink, ground,
  ground texture, font, headline size, head readout, gridlines, format.
- **Formats.** 4:5, 1:1, 16:9 and 1.91:1, all authored at 1080 wide except 16:9 at 1920.
- **Exports.** PNG at 2x, copy to clipboard, GIF and WebP of the reveal, PDF.
- **Checks.** Live warnings for a headline over 20 words, a source with no year, a unit line
  with no unit, and contrast under 4.5:1.

## The contract

chart-kit writes, chart-studio reads.

```
{
  "schema": 1,
  "sealed": { "id", "chartType", "series", "x", "y", "value", "hash" },
  "card":   { "headline", "unit", "source", "accent", ... }
}
```

The hash is SHA-256 over `"1955.00,3.22;1955.10,3.22;..."`, two decimals per coordinate, so
Python and JavaScript produce the same string. The same JSON is inlined into the single-file
HTML the kit ships, so the file and the studio render the same card.

## Local

```
npm install
npm run dev -- --port 5180    # http://127.0.0.1:5180/chart-studio/
npm run build                 # tsc --noEmit && vite build
```

Drop a `.figure.json` anywhere on the window, or use Open figure.json.

## Layout

```
src/
  App.tsx                 state, exports, drag and drop
  modes/FigureCard.tsx    the card at 1080 wide, everything scaled from w
  components/FigureChart  echarts, series sliced to the reveal, head pill position
  components/ControlRail  the five panels
  lib/figure.ts           fingerprint, sha256, load, refuse
  lib/theme.ts            contrast and CSS variables
  lib/seed.ts             the German plant figure, so the studio opens with something real
```

## Licence

MIT.
