import { defineConfig } from 'vite'
import { sharedConfig } from '../../vite.shared.ts'

export default defineConfig({
  ...sharedConfig({ csp: true }),
  build: { outDir: 'dist/renderer' },
  server: { port: 5174, strictPort: true },
})
