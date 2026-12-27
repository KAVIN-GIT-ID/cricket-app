import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    cloudflare({ persistState: process.env.TEST_STATE ? { path: process.env.TEST_STATE } : true }),
    VitePWA({
      registerType: 'autoUpdate',
      outDir: 'dist/client',
      includeAssets: ['icon.svg', 'icon-180.png'],
      manifest: {
        name: 'New Lions Cricket',
        short_name: 'New Lions',
        description: 'Team stats, results and live scoring',
        display: 'standalone',
        start_url: '/',
        theme_color: '#33509c',
        background_color: '#f2f3f5',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png}', '**/outfit*-latin-[0-9]*.woff2'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//, /^\/privacy/, /^\/\.well-known\//],
      },
    }),
  ],
})
