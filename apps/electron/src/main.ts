import { mountTodoApp, type TodoStorage } from '@todo/core'

declare global {
  interface Window {
    /** preload.ts 가 노출하는 객체 */
    todoStorage: TodoStorage
  }
}

mountTodoApp(window.todoStorage)
