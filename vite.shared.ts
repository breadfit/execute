import react from '@vitejs/plugin-react'
import type { Plugin, UserConfig } from 'vite'

// 개발 서버의 HMR은 인라인 스크립트를 쓰므로 CSP는 빌드 결과물에만 넣는다.
function cspOnBuild(): Plugin {
  return {
    name: 'csp-on-build',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: {
          'http-equiv': 'Content-Security-Policy',
          content: "default-src 'self'; style-src 'self' 'unsafe-inline'",
        },
        injectTo: 'head-prepend',
      },
    ],
  }
}

export function sharedConfig({ csp }: { csp: boolean }): UserConfig {
  return { base: './', plugins: [react(), csp && cspOnBuild()] }
}
