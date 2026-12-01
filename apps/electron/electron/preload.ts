import { contextBridge, ipcRenderer } from 'electron'

// 렌더러에는 필요한 두 함수만 노출한다.
contextBridge.exposeInMainWorld('todoStorage', {
  load: () => ipcRenderer.invoke('todos:load'),
  save: (todos: unknown) => ipcRenderer.invoke('todos:save', todos),
})
