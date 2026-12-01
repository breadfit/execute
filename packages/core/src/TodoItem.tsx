import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { Todo } from './todos'
import { isComposing } from './keyboard'

interface Props {
  todo: Todo
  onToggle(): void
  onRename(title: string): void
  onRemove(): void
}

export function TodoItem({ todo, onToggle, onRename, onRemove }: Props) {
  const [draft, setDraft] = useState<string | null>(null)
  const titleRef = useRef<HTMLButtonElement>(null)
  const refocus = useRef(false)
  const editing = draft !== null

  useEffect(() => {
    if (!editing && refocus.current) {
      refocus.current = false
      titleRef.current?.focus()
    }
  }, [editing])

  function finish(save: boolean) {
    if (draft === null) return
    if (save) onRename(draft)
    setDraft(null)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (isComposing(event)) return
    if (event.key !== 'Enter' && event.key !== 'Escape') return
    event.preventDefault()
    refocus.current = true
    finish(event.key === 'Enter')
  }

  return (
    <li className={todo.completed ? 'item done' : 'item'}>
      <label className="check">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={onToggle}
          aria-label={`${todo.title} 완료`}
        />
      </label>
      {draft !== null ? (
        <input
          className="edit"
          value={draft}
          autoFocus
          aria-label="할 일 수정"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => finish(true)}
        />
      ) : (
        <button
          ref={titleRef}
          type="button"
          className="title"
          title="더블클릭하여 수정"
          onDoubleClick={() => setDraft(todo.title)}
          // detail === 0 은 키보드(Enter/Space)로 누른 경우다.
          onClick={(e) => e.detail === 0 && setDraft(todo.title)}
        >
          {todo.title}
        </button>
      )}
      <button type="button" className="remove" onClick={onRemove} aria-label={`${todo.title} 삭제`}>
        ✕
      </button>
    </li>
  )
}
