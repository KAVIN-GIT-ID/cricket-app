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
      includeAssets: ['icon-180.png'],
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
          { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Each photo version has its own address, so a saved copy is never out of date.
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/api/photos/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'photos',
              expiration: { maxEntries: 150 },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
        globPatterns: ['**/*.{js,css,html,svg,png,webp}', '**/archivo-latin-wdth-normal*.woff2'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//, /^\/privacy/, /^\/\.well-known\//],
      },
    }),
  ],
})
