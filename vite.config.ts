import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// One HTML with everything inlined, so the studio opens from disk as well as from Pages.
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile({ removeViteModuleLoader: true })],
  build: { assetsInlineLimit: 100000000, cssCodeSplit: false, reportCompressedSize: false },
})
