<p align="center">
  <img src="assets/logo.png" alt="" width="72" height="72">
</p>

<h1 align="center">Chart studio</h1>

<p align="center">A sealed chart, an editable card. The numbers arrive locked, everything around them is yours.</p>

<p align="center">
  <a href="https://electrifysimon.github.io/chart-studio/"><img alt="live" src="https://img.shields.io/badge/live-open-FFB020?style=flat-square&labelColor=0E1116"></a>
  <img alt="licence" src="https://img.shields.io/badge/licence-MIT-9AA3AD?style=flat-square&labelColor=0E1116">
  <img alt="stack" src="https://img.shields.io/badge/React%2019%20%2B%20Vite-9AA3AD?style=flat-square&labelColor=0E1116">
  <img alt="last commit" src="https://img.shields.io/github/last-commit/ElectrifySimon/chart-studio?style=flat-square&color=9AA3AD&labelColor=0E1116">
</p>

<p align="center">
  <img src="assets/screenshot.png" alt="Screenshot of Chart studio" width="900">
</p>

<p align="center"><sub>Interface, mark and palette follow the Ladder brand: graphite <code>#0E1116</code>, amber <code>#FFB020</code>, paper <code>#F4F5F2</code>, Space Grotesk and Inter.</sub></p>

## What it does

- Open a `figure.json` and the chart appears on a card, drawn once from left to right.
- Rewrite the card around it: kicker, headline, unit line, source, date, palette, typeface, headline size, readout size, gridlines, head readout.
- One palette control swaps ground, ink, accent, texture and gridlines together: paper, paper grid, paper dots, white, amber wash, graphite, graphite grid, panel, panel amber wash.
- The series cannot be edited. Each file carries a SHA-256 of its numbers and the studio refuses one whose numbers have moved.
- Three sizes: 4:5 at 1080 by 1350, 1:1 at 1080 square, 16:9 at 1600 by 900.
- A signature block: your name, the Ladder mark, placed footer left, footer right or top right.
- Export PNG at 2x, copy to clipboard, GIF or WebP of the reveal, or a PDF. The animated exports sample 150 frames at 70 ms, so a reveal runs about ten and a half seconds.
- Live checks while you type: headline over 20 words, source with no year in brackets, unit line with no unit, ink or accent under 4.5:1.

## Run it

```bash
npm install
npm run dev -- --port 5180    # http://127.0.0.1:5180/chart-studio/
npm run build                 # one self-contained dist/index.html
```

## How it works

React 19 and Vite, no backend, no network calls. A figure file carries two blocks: `sealed` (series, axes, number format, hash) and `card` (everything you can change). The studio reads the first and writes only the second, so a card can be re-edited months later without the numbers moving under it. The build inlines the script, the styles and the fonts into one HTML, which opens from disk as well as from Pages.

The engine is the one behind [card-studio](https://github.com/ElectrifySimon/card-studio): same stage, timeline, capture, GIF, WebP and PDF code, with one mode instead of two families.

## Limits

- Series, chart type, axes and number format are read only. A wrong chart is rebuilt at the source, not patched here.
- Schema 3 adds `line-race`: several named strokes on one shared x grid, each with its own colour and its name at the head, plus a year counter. `sealed.races` carries them and the sealed hash covers every stroke.
- Nothing is uploaded. Cards live in the browser's local storage until you export them.
- The published page is not gated; the figure files are yours to share.

## Licence

MIT. See `LICENSE`.

Made by Simon Benmarraze in his own time, with Hermes, an AI assistant.
