import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import type { TodoStorage } from './storage'
import { TodoApp } from './TodoApp'
import './styles.css'

export function mountTodoApp(storage: TodoStorage): void {
  const root = document.getElementById('root')
  if (!root) throw new Error('#root 요소가 없습니다.')
  createRoot(root).render(
    <StrictMode>
      <TodoApp storage={storage} />
    </StrictMode>,
  )
}
