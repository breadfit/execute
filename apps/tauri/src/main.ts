import { mountTodoApp, type TodoStorage } from '@todo/core'
import { invoke } from '@tauri-apps/api/core'

const tauriStorage: TodoStorage = {
  load: () => invoke('load_todos'),
  save: (todos) => invoke('save_todos', { todos }),
}

mountTodoApp(tauriStorage)
