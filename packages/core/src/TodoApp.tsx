import { useState, type FormEvent } from 'react'
import { isComposing } from './keyboard'
import type { TodoStorage } from './storage'
import { TodoItem } from './TodoItem'
import {
  addTodo,
  clearCompleted,
  filterTodos,
  removeTodo,
  renameTodo,
  toggleTodo,
  type Filter,
} from './todos'
import { useTodos } from './useTodos'

const FILTERS: { value: Filter; label: string; empty: string }[] = [
  { value: 'all', label: '전체', empty: '할 일을 추가해 보세요.' },
  { value: 'active', label: '진행중', empty: '진행중인 할 일이 없습니다.' },
  { value: 'completed', label: '완료', empty: '완료한 할 일이 없습니다.' },
]

export function TodoApp({ storage }: { storage: TodoStorage }) {
  const { todos, status, saveFailed, update } = useTodos(storage)
  const [text, setText] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

  const ready = status === 'ready'
  const visible = filterTodos(todos, filter)
  const remaining = todos.filter((t) => !t.completed).length

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!text.trim()) return
    const id = crypto.randomUUID()
    const now = Date.now()
    update((current) => addTodo(current, text, id, now))
    setText('')
  }

  return (
    <main className="app">
      <header>
        <h1>할 일</h1>
        <p className="count" aria-live="polite">
          남은 {remaining}개
        </p>
      </header>

      <form className="add" onSubmit={handleSubmit}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && isComposing(e) && e.preventDefault()}
          placeholder="새 할 일 입력"
          aria-label="새 할 일"
          disabled={!ready}
          autoFocus
        />
        <button type="submit" disabled={!ready || !text.trim()}>
          추가
        </button>
      </form>

      <nav className="filters" aria-label="필터">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </nav>

      {status === 'error' && (
        <p className="error" role="alert">
          저장된 데이터를 읽지 못했습니다. 데이터를 보호하기 위해 편집을 막았습니다.
        </p>
      )}
      {saveFailed && (
        <p className="error" role="alert">
          저장하지 못했습니다. 앱을 닫으면 최근 변경이 사라질 수 있습니다.
        </p>
      )}

      {ready && visible.length === 0 ? (
        <p className="empty">{FILTERS.find((f) => f.value === filter)?.empty}</p>
      ) : (
        <ul className="list">
          {visible.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={() => update((current) => toggleTodo(current, todo.id))}
              onRename={(title) => update((current) => renameTodo(current, todo.id, title))}
              onRemove={() => update((current) => removeTodo(current, todo.id))}
            />
          ))}
        </ul>
      )}

      <footer>
        <button
          type="button"
          className="clear"
          disabled={remaining === todos.length}
          onClick={() => update(clearCompleted)}
        >
          완료 항목 지우기
        </button>
      </footer>
    </main>
  )
}
