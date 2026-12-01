export interface Todo {
  id: string
  title: string
  completed: boolean
  createdAt: number
}

export type Filter = 'all' | 'active' | 'completed'

export function addTodo(todos: Todo[], title: string, id: string, createdAt: number): Todo[] {
  const trimmed = title.trim()
  if (!trimmed) return todos
  return [...todos, { id, title: trimmed, completed: false, createdAt }]
}

export function toggleTodo(todos: Todo[], id: string): Todo[] {
  return todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
}

/** 빈 제목으로는 바꾸지 않는다. */
export function renameTodo(todos: Todo[], id: string, title: string): Todo[] {
  const trimmed = title.trim()
  if (!trimmed) return todos
  return todos.map((t) => (t.id === id ? { ...t, title: trimmed } : t))
}

export function removeTodo(todos: Todo[], id: string): Todo[] {
  return todos.filter((t) => t.id !== id)
}

export function clearCompleted(todos: Todo[]): Todo[] {
  return todos.filter((t) => !t.completed)
}

export function filterTodos(todos: Todo[], filter: Filter): Todo[] {
  if (filter === 'all') return todos
  return todos.filter((t) => t.completed === (filter === 'completed'))
}

function isTodo(value: unknown): value is Todo {
  if (typeof value !== 'object' || value === null) return false
  const t = value as Record<string, unknown>
  return (
    typeof t.id === 'string' &&
    typeof t.title === 'string' &&
    typeof t.completed === 'boolean' &&
    Number.isSafeInteger(t.createdAt)
  )
}

/**
 * 저장소에서 읽은 값을 검증한다. 저장한 적이 없으면(null) 빈 목록이다.
 * 형식이 틀리면 예외를 던진다. 조용히 빈 목록으로 바꾸면 기존 데이터를 덮어쓰게 된다.
 */
export function parseTodos(value: unknown): Todo[] {
  if (value === null || value === undefined) return []
  if (!Array.isArray(value) || !value.every(isTodo)) {
    throw new Error('저장된 할 일 데이터의 형식이 올바르지 않습니다.')
  }
  return value.map(({ id, title, completed, createdAt }) => ({ id, title, completed, createdAt }))
}
