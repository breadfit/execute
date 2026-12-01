import path from 'node:path'
import { app, BrowserWindow, ipcMain } from 'electron'
import { loadTodos, saveTodos } from './fileStore'

const devUrl = app.isPackaged ? undefined : process.env.VITE_DEV_SERVER_URL

function createWindow() {
  const window = new BrowserWindow({
    width: 480,
    height: 720,
    minWidth: 375,
    minHeight: 480,
    title: 'Todo Electron',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  })

  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  window.webContents.on('will-navigate', (event, url) => {
    if (url !== window.webContents.getURL()) event.preventDefault()
  })

  if (devUrl) void window.loadURL(devUrl)
  else void window.loadFile(path.join(__dirname, '../renderer/index.html'))
}

// 두 프로세스가 같은 파일을 쓰지 않도록 하나만 실행한다.
if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => {
    const [window] = BrowserWindow.getAllWindows()
    if (window?.isMinimized()) window.restore()
    window?.focus()
  })

  void app.whenReady().then(() => {
    const file = path.join(app.getPath('userData'), 'todos.json')
    ipcMain.handle('todos:load', () => loadTodos(file))
    ipcMain.handle('todos:save', (_event, todos: unknown) => saveTodos(file, todos))
    createWindow()

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
  })

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit()
  })
}
