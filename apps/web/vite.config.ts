import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { sharedConfig } from '../../vite.shared.ts'

const shared = sharedConfig({ csp: true })

export default defineConfig({
  ...shared,
  plugins: [
    shared.plugins,
    VitePWA({
      // 새 버전은 자동으로 받아 두고 다음에 열 때 반영한다.
      registerType: 'autoUpdate',
      // CSP가 인라인 스크립트를 막으므로 별도 파일(registerSW.js)로 등록한다.
      injectRegister: 'script-defer',
      // 아이콘은 globPatterns가 이미 담으므로 중복 등록을 끈다.
      includeManifestIcons: false,
      manifest: {
        id: './',
        name: 'Todo Web',
        short_name: 'Todo',
        description: '오프라인에서도 쓰는 할 일 목록',
        lang: 'ko',
        start_url: './',
        scope: './',
        display: 'standalone',
        theme_color: '#ffffff',
        background_color: '#ffffff',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png}'],
        // script 등록 방식에서는 autoUpdate만으로 켜지지 않아 직접 지정한다.
        skipWaiting: true,
        clientsClaim: true,
      },
    }),
  ],
})
