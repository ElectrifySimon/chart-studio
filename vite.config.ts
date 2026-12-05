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

export default defineConfig({
  plugins: [react(), viteSingleFile({ removeViteModuleLoader: true }), stampPlugin],
  define: { __BUILD__: JSON.stringify(BUILD) },
  base: './',
  build: { assetsInlineLimit: 100000000, cssCodeSplit: false, reportCompressedSize: false },
})
