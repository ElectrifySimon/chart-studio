import fs from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// One HTML with everything inlined, so the studio opens from disk as well as from Pages.
const BUILD = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC'

// A stale tab must never outlive a deploy: the page compares its stamp with build.json
// and reloads itself once when they differ.
const stampPlugin = {
  name: 'build-stamp',
  apply: 'build' as const,
  closeBundle() {
    fs.writeFileSync('dist/build.json', JSON.stringify({ build: BUILD }))
  },
}

// The open menu reads figures/index.json, built from whatever json sits in public/figures,
// so a new figure is one file drop and a deploy, never a hand-edited list.
const figureIndexPlugin = {
  name: 'figure-index',
  apply: 'build' as const,
  closeBundle() {
    const dir = 'public/figures'
    if (!fs.existsSync(dir)) return
    const entries = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.json') && f !== 'index.json')
      .map((f) => {
        const doc = JSON.parse(fs.readFileSync(`${dir}/${f}`, 'utf8'))
        const sealed = doc.sealed || {}
        const card = doc.card || {}
        const label: string = doc.title || card.headline || sealed.id || f
        return {
          id: sealed.id || f.replace(/\.json$/, ''),
          title: label.length > 52 ? label.slice(0, 49).trimEnd() + '...' : label,
          file: 'figures/' + f,
          points:
            sealed.chartType === 'sankey'
              ? (sealed.links || []).length
              : sealed.chartType === 'line-race'
                ? (sealed.races || []).reduce(
                    (n: number, r: { points?: unknown[] }) => n + (r.points || []).length,
                    0,
                  )
                : Array.isArray(sealed.series)
                  ? sealed.series.length
                  : undefined,
          kind: sealed.chartType,
        }
      })
      .sort((a, b) => a.id.localeCompare(b.id))
    fs.writeFileSync('dist/figures/index.json', JSON.stringify(entries, null, 1))
  },
}

export default defineConfig({
  plugins: [react(), viteSingleFile({ removeViteModuleLoader: true }), stampPlugin, figureIndexPlugin],
  define: { __BUILD__: JSON.stringify(BUILD) },
  base: './',
  build: { assetsInlineLimit: 100000000, cssCodeSplit: false, reportCompressedSize: false },
})
