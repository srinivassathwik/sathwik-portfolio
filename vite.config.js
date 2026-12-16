import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import seoStatic from './seo-static.js'

export default defineConfig({
  // seoStatic(): plain-HTML copy of the content for crawlers that
  // don't run JavaScript — see seo-static.js
  plugins: [react(), seoStatic()],
  build: {
    rollupOptions: {
      output: {
        // Split rarely-changing vendor code into its own chunk so
        // browsers can cache it across deploys, and separate the
        // heaviest libraries (framer-motion, tsparticles) so the
        // core app chunk stays small.
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-motion': ['framer-motion'],
          'vendor-supabase': ['@supabase/supabase-js'],
        },
      },
    },
  },
})
