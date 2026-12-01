import { defineConfig } from 'vite'
import { sharedConfig } from '../../vite.shared.ts'

// CSP는 tauri.conf.json 에서 설정한다.
export default defineConfig({
  ...sharedConfig({ csp: false }),
  server: { port: 1420, strictPort: true },
})
