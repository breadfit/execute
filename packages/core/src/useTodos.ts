import { useCallback, useEffect, useRef, useState } from 'react'
import type { TodoStorage } from './storage'
import { parseTodos, type Todo } from './todos'

export type LoadStatus = 'loading' | 'ready' | 'error'

export function useTodos(storage: TodoStorage) {
  const [todos, setTodos] = useState<Todo[]>([])
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [saveFailed, setSaveFailed] = useState(false)
  const latest = useRef<Todo[]>([])
  const queue = useRef<Promise<void>>(Promise.resolve())

  useEffect(() => {
    let cancelled = false
    storage
      .load()
      .then(parseTodos)
      .then((loaded) => {
        if (cancelled) return
        latest.current = loaded
        setTodos(loaded)
        setStatus('ready')
      })
      .catch((error: unknown) => {
        console.error(error)
        if (!cancelled) setStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [storage])

  const update = useCallback(
    (change: (current: Todo[]) => Todo[]) => {
      const next = change(latest.current)
      if (next === latest.current) return
      latest.current = next
      setTodos(next)
      // 저장 요청이 뒤바뀌어 옛 목록이 남지 않도록 순서대로 처리한다.
      queue.current = queue.current
        .then(() => storage.save(next))
        .then(() => setSaveFailed(false))
        .catch((error: unknown) => {
          console.error(error)
          setSaveFailed(true)
        })
    },
    [storage],
  )

  return { todos, status, saveFailed, update }
}
