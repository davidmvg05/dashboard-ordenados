import { fileURLToPath } from 'node:url'

export default defineNuxtConfig({
  ssr: false,
  compatibilityDate: '2025-07-01',
  devtools: { enabled: false },
  modules: ['@nuxt/ui'],
  css: ['~/assets/css/main.css'],
  app: {
    baseURL: './',
    head: {
      title: 'ORDENADOS — Gestão Salarial • Dashboard',
      htmlAttrs: {
        lang: 'en'
      },
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/logo/logotipo.svg' }
      ]
    }
  },
  alias: {
    '#shared': fileURLToPath(new URL('./shared', import.meta.url))
  },
  colorMode: {
    classSuffix: '',
    preference: 'system',
    fallback: 'light'
  },
  icon: {
    provider: 'none',
    clientBundle: {
      scan: true,
      icons: [
        'lucide:layout-dashboard',
        'lucide:search',
        'lucide:panel-left-close',
        'lucide:panel-left-open',
        'lucide:chevron-down',
        'lucide:chevron-right',
        'lucide:chevrons-up-down',
        'lucide:plus',
        'lucide:ellipsis-vertical',
        'lucide:ellipsis',
        'lucide:folder',
        'lucide:folder-open',
        'lucide:folder-plus',
        'lucide:folder-sync',
        'lucide:folder-input',
        'lucide:eye',
        'lucide:pencil',
        'lucide:file-pen-line',
        'lucide:file-text',
        'lucide:file-up',
        'lucide:trash-2',
        'lucide:upload',
        'lucide:user',
        'lucide:sun-moon',
        'lucide:sun',
        'lucide:moon',
        'lucide:check',
        'lucide:info',
        'lucide:x-circle',
        'lucide:alert-circle',
        'lucide:triangle-alert',
        'lucide:undo-2',
        'lucide:sparkles',
        'lucide:external-link',
        'lucide:x',
        'lucide:loader-circle',
        'lucide:download',
        'lucide:globe',
        'lucide:hard-drive',
        'lucide:refresh-cw'
      ]
    }
  }
})
