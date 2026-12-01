import fs from 'node:fs'
import path from 'node:path'
import { parseTodos } from '@todo/core/todos'

export function loadTodos(file: string): unknown {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw error
  }
}

export function saveTodos(file: string, value: unknown): void {
  if (!Array.isArray(value)) throw new Error('할 일 목록이 아닙니다.')
  const todos = parseTodos(value)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  // 쓰는 도중 종료되어도 기존 파일이 깨지지 않도록 임시 파일에 쓰고 바꾼다.
  const temp = `${file}.tmp`
  fs.writeFileSync(temp, JSON.stringify(todos, null, 2), 'utf8')
  fs.renameSync(temp, file)
}
