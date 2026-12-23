import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Inline the small production CSS bundle into index.html. This removes the
// extra stylesheet network request while keeping Vite's normal CSS processing.
function inlineProductionCss() {
  return {
    name: 'inline-production-css',
    apply: 'build',
    generateBundle(_options, bundle) {
      const cssAssets = Object.values(bundle).filter(
        (item) => item.type === 'asset' && item.fileName.endsWith('.css'),
      )
      if (cssAssets.length === 0) return

      for (const htmlAsset of Object.values(bundle)) {
        if (htmlAsset.type !== 'asset' || !htmlAsset.fileName.endsWith('.html')) continue
        let html = String(htmlAsset.source)

        for (const cssAsset of cssAssets) {
          const escapedFileName = cssAsset.fileName.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')
          const stylesheetLink = new RegExp(
            `<link\\b(?=[^>]*\\brel=["']stylesheet["'])(?=[^>]*\\bhref=["'](?:/)?${escapedFileName}(?:\\?[^"']*)?["'])[^>]*>`,
            'gi',
          )
          html = html.replace(stylesheetLink, `<style>\\n${String(cssAsset.source)}\\n</style>`)
          delete bundle[cssAsset.fileName]
        }

        htmlAsset.source = html
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), inlineProductionCss()],
  server: {
    allowedHosts: ['jeni.it.cyou', 'jenidevops.in']
  },
  preview: {
    allowedHosts: ['jeni.it.cyou', 'jenidevops.in'],
    port: 4173
  }
})
