import type { KeyboardEvent } from 'react'

/** 한글 등 IME 조합 중인 키 입력인지 확인한다. 229는 WebKit(Tauri의 macOS 웹뷰) 대응이다. */
export function isComposing(event: KeyboardEvent): boolean {
  return event.nativeEvent.isComposing || event.keyCode === 229
}
