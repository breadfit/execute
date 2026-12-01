import { describe, expect, it } from 'vitest'
import {
  addTodo,
  clearCompleted,
  filterTodos,
  parseTodos,
  removeTodo,
  renameTodo,
  toggleTodo,
  type Todo,
} from '../src/todos'

const base: Todo[] = [
  { id: 'a', title: '보고서', completed: false, createdAt: 1 },
  { id: 'b', title: '장보기', completed: true, createdAt: 2 },
]

describe('todos', () => {
  it('앞뒤 공백을 지우고 추가하며, 빈 입력은 무시한다', () => {
    expect(addTodo([], '  운동  ', 'c', 3)).toEqual([
      { id: 'c', title: '운동', completed: false, createdAt: 3 },
    ])
    expect(addTodo(base, '   ', 'c', 3)).toBe(base)
  })

  it('완료 상태 전환, 이름 변경, 삭제', () => {
    expect(toggleTodo(base, 'a')[0]?.completed).toBe(true)
    expect(renameTodo(base, 'a', ' 회의록 ')[0]?.title).toBe('회의록')
    expect(renameTodo(base, 'a', '  ')).toBe(base)
    expect(removeTodo(base, 'a').map((t) => t.id)).toEqual(['b'])
  })

  it('필터와 완료 항목 일괄 삭제', () => {
    expect(filterTodos(base, 'all')).toHaveLength(2)
    expect(filterTodos(base, 'active').map((t) => t.id)).toEqual(['a'])
    expect(filterTodos(base, 'completed').map((t) => t.id)).toEqual(['b'])
    expect(clearCompleted(base).map((t) => t.id)).toEqual(['a'])
  })

  it('저장 데이터를 검증한다', () => {
    expect(parseTodos(null)).toEqual([])
    expect(parseTodos(base)).toEqual(base)
    expect(() => parseTodos({})).toThrow()
    expect(() => parseTodos([{ id: 1 }])).toThrow()
  })
})
