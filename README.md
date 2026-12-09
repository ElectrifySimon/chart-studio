<p align="center">
  <img src="assets/logo.png" alt="" width="72" height="72">
</p>

<h1 align="center">Chart studio</h1>

<p align="center">A sealed chart, an editable card.</p>

<p align="center">
  <a href="https://electrifysimon.github.io/chart-studio/"><img alt="live" src="https://img.shields.io/badge/live-open-FFB020?style=flat-square&labelColor=3A434E"></a>
  <img alt="licence" src="https://img.shields.io/badge/licence-MIT-2A323C?style=flat-square&labelColor=3A434E">
  <img alt="stack" src="https://img.shields.io/badge/React%2019%20%2B%20Vite-2A323C?style=flat-square&labelColor=3A434E">
  <img alt="last commit" src="https://img.shields.io/github/last-commit/ElectrifySimon/chart-studio?style=flat-square&color=2A323C&labelColor=3A434E">
</p>

<p align="center">
  <img src="assets/screenshot.png" alt="Chart studio with an open figure" width="900">
</p>

Chart studio opens a figure file and lets everything around the plot be rewritten while the numbers stay fixed. A `figure.json` carries two blocks, a sealed one with the series, axes, number format and a SHA-256 of the numbers, and a card block with the text and styling. Reading the sealed block and writing only the card, the studio refuses any file whose numbers no longer match the hash, so a card can be re-edited months later without the data moving underneath it.

## Summary

| Field | Value |
|---|---|
| What it is | Browser editor that wraps a sealed chart in an editable card |
| Input | `figure.json` with a sealed series block and an editable card block |
| Guard | SHA-256 of the numbers; a changed series is refused |
| Sizes | 4:5 at 1080 by 1350, 1:1 at 1080 square, 16:9 at 1600 by 900 |
| Output | PNG at 2x, clipboard, GIF or WebP of the reveal, PDF |
| Live page | https://electrifysimon.github.io/chart-studio/ |
| Build | `npm install`, then `npm run build` for one self-contained HTML file |
| Server | None; no backend and no network calls |

## Interface

Card exposes kicker, headline, unit line, source, date, palette, typeface, headline size, readout size, gridlines and a head readout. One palette control swaps ground, ink, accent, texture and gridlines together across nine combinations, from paper to graphite. Checks run while typing, flagging a headline over 20 words, a source with no year in brackets, a unit line with no unit, and ink or accent below 4.5 to 1 contrast. A card that breaks the house rules is caught before export.

## Data sources

Figures arrive as `figure.json` files written by the chart kit in this account, and the studio holds no dataset of its own. Numbers live only in the sealed block, whose hash the studio checks before it draws anything on the card.

## Local build

```bash
npm install
npm run dev -- --port 5180    # http://127.0.0.1:5180/chart-studio/
npm run build                 # one self-contained dist/index.html
```

## Constraints

Series cannot be edited in the studio, by design, so a wrong number is fixed in the file that produced it. Animated exports sample 150 frames at 70 ms each, which fixes a full reveal at about ten and a half seconds. Palette combinations are closed at nine, and typefaces are closed at the fonts bundled with the build, which keeps a card portable between machines.

## Licence

This is a personal project, published for anyone to use under the MIT licence in LICENSE. The software is provided as is, without warranty and without liability, as set out there.
