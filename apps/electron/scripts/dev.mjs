// Vite 개발 서버를 띄운 뒤 Electron을 연결한다. 메인 프로세스 수정은 재실행이 필요하다.
import { spawn } from 'node:child_process'
import electron from 'electron'
import { createServer } from 'vite'
import './build-main.mjs'

const server = await createServer()
await server.listen()

const child = spawn(electron, ['.'], {
  stdio: 'inherit',
  env: { ...process.env, VITE_DEV_SERVER_URL: server.resolvedUrls.local[0] },
})
child.on('close', async (code) => {
  await server.close()
  process.exit(code ?? 0)
})
