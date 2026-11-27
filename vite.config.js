import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.svg', 'audio/**/*', 'images/**/*'],
      manifest: {
        name: 'Langkah Kecil',
        short_name: 'Langkah Kecil',
        description: 'Belajar huruf, angka, dan rutinitas harian dengan santai.',
        lang: 'id',
        start_url: '/',
        display: 'standalone',
        orientation: 'landscape',
        background_color: '#E8F1FB',
        theme_color: '#7CC4F2',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webp,mp3,ogg,json,woff2}']
      }
    })
  ]
});
