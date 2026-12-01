import type { Todo } from './todos'

/** 실행 환경마다 이 인터페이스만 구현하면 같은 화면을 쓸 수 있다. */
export interface TodoStorage {
  /** 저장한 적이 없으면 null. 검증은 호출하는 쪽에서 한다. */
  load(): Promise<unknown>
  save(todos: Todo[]): Promise<void>
}
