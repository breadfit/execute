import type { TodoStorage } from '@todo/core'

const KEY = 'todo-list.todos'

export const localStorageStorage: TodoStorage = {
  async load() {
    const raw = localStorage.getItem(KEY)
    return raw === null ? null : JSON.parse(raw)
  },
  async save(todos) {
    localStorage.setItem(KEY, JSON.stringify(todos))
  },
}
