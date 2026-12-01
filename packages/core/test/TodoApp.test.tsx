// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { TodoStorage } from '../src/storage'
import { TodoApp } from '../src/TodoApp'

afterEach(cleanup)

function memoryStorage(initial: unknown = null) {
  return {
    load: vi.fn(async () => initial),
    save: vi.fn<TodoStorage['save']>(async () => {}),
  }
}

async function renderReady(storage: TodoStorage) {
  render(<TodoApp storage={storage} />)
  const input = screen.getByLabelText<HTMLInputElement>('새 할 일')
  await waitFor(() => expect(input.disabled).toBe(false))
  return input
}

const saved = [{ id: 'a', title: '보고서', completed: false, createdAt: 1 }]

describe('TodoApp', () => {
  it('추가, 완료, 필터, 일괄 삭제가 저장까지 이어진다', async () => {
    const storage = memoryStorage()
    const input = await renderReady(storage)

    fireEvent.change(input, { target: { value: '운동' } })
    fireEvent.submit(input.closest('form')!)
    expect(input.value).toBe('')
    expect(screen.getByText('남은 1개')).toBeTruthy()

    fireEvent.click(screen.getByLabelText('운동 완료'))
    fireEvent.click(screen.getByRole('button', { name: '진행중' }))
    expect(screen.queryByText('운동')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: '완료 항목 지우기' }))
    await waitFor(() => expect(storage.save).toHaveBeenLastCalledWith([]))
  })

  it('더블클릭 수정: Enter는 저장, Escape는 취소', async () => {
    await renderReady(memoryStorage(saved))

    fireEvent.doubleClick(screen.getByRole('button', { name: '보고서' }))
    let edit = screen.getByLabelText('할 일 수정')
    fireEvent.change(edit, { target: { value: '버리는 값' } })
    fireEvent.keyDown(edit, { key: 'Escape' })
    expect(screen.getByRole('button', { name: '보고서' })).toBeTruthy()

    fireEvent.doubleClick(screen.getByRole('button', { name: '보고서' }))
    edit = screen.getByLabelText('할 일 수정')
    fireEvent.change(edit, { target: { value: '회의록' } })
    fireEvent.keyDown(edit, { key: 'Enter' })
    expect(screen.getByRole('button', { name: '회의록' })).toBeTruthy()
  })

  it('IME 조합 중 Enter는 수정을 끝내지 않는다', async () => {
    await renderReady(memoryStorage(saved))
    fireEvent.doubleClick(screen.getByRole('button', { name: '보고서' }))
    const edit = screen.getByLabelText('할 일 수정')
    fireEvent.keyDown(edit, { key: 'Enter', keyCode: 229 })
    expect(screen.queryByLabelText('할 일 수정')).not.toBeNull()
  })

  it('읽기에 실패하면 편집을 막고 덮어쓰지 않는다', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const storage = memoryStorage('깨진 데이터')
    render(<TodoApp storage={storage} />)
    expect(await screen.findByRole('alert')).toBeTruthy()
    expect(screen.getByLabelText<HTMLInputElement>('새 할 일').disabled).toBe(true)
    expect(storage.save).not.toHaveBeenCalled()
  })
})
