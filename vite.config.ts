import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss(), cloudflare()],
  server: { port: 5184, strictPort: false },
  build: {
    rollupOptions: {
      output: {
        // Keep vendor code in its own chunks so no single chunk crosses the size warning.
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('motion') || id.includes('framer')) return 'motion'
          if (id.includes('lucide')) return 'icons'
          if (id.includes('react') || id.includes('scheduler')) return 'react'
          return 'vendor'
        },
      },
    },
  },
})
