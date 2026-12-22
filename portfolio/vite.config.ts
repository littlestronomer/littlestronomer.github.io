import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {
    outDir: '../dist',
    rollupOptions: {
      // The portfolio at /, the project pages at /exact-first/ (Flash-ABIDES) and /kkb/, and my hobby corner at
      // /walk/. The page at /walk/page/ only sends old links on to the portfolio.
      input: {
        main: 'index.html',
        exactFirst: 'exact-first/index.html',
        kkb: 'kkb/index.html',
        walk: 'walk/index.html',
        walkPage: 'walk/page/index.html',
      },
    },
  }
})
