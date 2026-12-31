import { readFileSync, writeFileSync, unlinkSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

const SITE_BASE_URL = 'https://davidmvg05.github.io/dashboard-ordenados'

const LOCALIZED_PAGE_ALIASES: ReadonlyArray<{
  source: string
  oldSlug: string
  slugs: readonly string[]
}> = [
  {
    source: 'contacto.html',
    oldSlug: 'contacto',
    slugs: ['contact', 'kontakt']
  },
  {
    source: 'privacidade.html',
    oldSlug: 'privacidade',
    slugs: [
      'politica-de-privacidade',
      'privacy-policy',
      'datenschutzerklaerung',
      'politica-de-privacidad',
      'politique-de-confidentialite'
    ]
  }
]

function localizedPagesPlugin(): Plugin {
  return {
    name: 'localized-pages-aliases',
    closeBundle() {
      const outDir = resolve(__dirname, 'dist')
      for (const group of LOCALIZED_PAGE_ALIASES) {
        const sourcePath = resolve(outDir, group.source)
        if (!existsSync(sourcePath)) continue
        const html = readFileSync(sourcePath, 'utf8')
        const sourceUrl = `${SITE_BASE_URL}/${group.oldSlug}`
        for (const slug of group.slugs) {
          const targetUrl = `${SITE_BASE_URL}/${slug}`
          writeFileSync(
            resolve(outDir, `${slug}.html`),
            html.replaceAll(sourceUrl, targetUrl),
            'utf8'
          )
        }
        if (group.oldSlug === 'privacidade') {
          unlinkSync(sourcePath)
        }
      }
    }
  }
}

export default defineConfig({
  appType: 'mpa',
  base: './',
  publicDir: 'public',
  plugins: [localizedPagesPlugin()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      input: {
        main: 'index.html',
        privacidade: 'privacidade.html',
        contacto: 'contacto.html',
        notFound: '404.html'
      }
    }
  }
})
