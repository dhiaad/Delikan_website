import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Les polices restent des fichiers à part : intégrées en data: URI, elles seraient bloquées par la politique de
    // sécurité du site (font-src 'self', voir public/_headers).
    assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined),
  },
})
