import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { loadTodos, saveTodos } from '../electron/fileStore'

let dir: string
let file: string

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'todo-'))
  file = path.join(dir, 'nested', 'todos.json')
})
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }))

const todos = [{ id: 'a', title: '보고서', completed: false, createdAt: 1 }]

describe('fileStore', () => {
  it('파일이 없으면 null, 저장 후에는 같은 값을 읽는다', () => {
    expect(loadTodos(file)).toBeNull()
    saveTodos(file, todos)
    expect(loadTodos(file)).toEqual(todos)
  })

  it('잘못된 값은 저장하지 않고 기존 파일을 지킨다', () => {
    saveTodos(file, todos)
    expect(() => saveTodos(file, [{ id: 1 }])).toThrow()
    expect(() => saveTodos(file, null)).toThrow()
    expect(loadTodos(file)).toEqual(todos)
  })

  it('깨진 파일은 예외를 던진다', () => {
    fs.mkdirSync(path.dirname(file))
    fs.writeFileSync(file, '{깨짐')
    expect(() => loadTodos(file)).toThrow()
  })
})
