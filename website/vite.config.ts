import { defineConfig } from 'vite'

export default defineConfig({
  appType: 'mpa',
  base: './',
  publicDir: 'public',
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
