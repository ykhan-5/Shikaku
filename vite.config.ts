import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Shikaku Daily',
        short_name: 'Shikaku',
        description: 'Daily Shikaku puzzle challenge',
        theme_color: '#4a7c59',
        background_color: '#f8f8f6',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /\/functions\/v1\/daily/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'daily-puzzle-cache',
              expiration: { maxEntries: 4, maxAgeSeconds: 86400 },
            },
          },
          {
            urlPattern: /\/functions\/v1\/leaderboard/,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'leaderboard-cache',
              expiration: { maxEntries: 10, maxAgeSeconds: 300 },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
})
