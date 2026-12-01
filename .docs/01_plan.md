# Todo List 3종 작업 계획서

## 배경/동기

같은 Todo List를 웹앱, Electron, Rust + Tauri 세 가지 방식으로 만들어, 실행 환경별 차이를 비교할 수 있는 예시를 만든다.

## 범위

- 기능(기본형): 추가, 완료 체크, 더블클릭 수정, 삭제, 전체/진행중/완료 필터, 완료 항목 일괄 삭제, 자동 저장
- 화면: 미니멀 단일열, 시스템 설정에 따른 라이트/다크 자동 전환
- 제외: 마감일, 우선순위, 검색, 순서 변경, 계정/서버 동기화, 코드 서명·공증, Windows/Linux 배포 파일 생성

## 방법

화면과 기능 코드는 `packages/core` 한 곳에 두고, 앱 3개는 저장 방식(`TodoStorage`)만 다르게 주입한다.

```mermaid
flowchart TD
    core["packages/core<br/>React 화면 + 상태 로직 + TodoStorage 인터페이스"]
    core --> web["apps/web"]
    core --> electron["apps/electron"]
    core --> tauri["apps/tauri"]
    web --> ls[("localStorage")]
    electron -->|preload IPC| main["Node 메인 프로세스"] --> f1[("userData/todos.json")]
    tauri -->|invoke| rust["Rust 커맨드"] --> f2[("app_data_dir/todos.json")]
```

| 항목 | 웹앱 | Electron | Tauri |
|------|------|----------|-------|
| 식별자 | 없음 | `com.duck3x.TodoElectron` | `com.duck3x.TodoTauri` |
| 저장 | localStorage | JSON 파일 (Node) | JSON 파일 (Rust) |
| 산출물 | 정적 파일 | `.app`, `.dmg` | `.app`, `.dmg` |

### 지켜야 할 점

- 한글 조합 중 Enter로 항목이 중복 등록되지 않아야 한다.
- 저장 파일을 읽지 못하면 덮어쓰지 않고 오류를 보여준다.
- 파일 저장은 임시 파일에 쓴 뒤 이름을 바꾸는 방식으로 한다.
- Electron: `contextIsolation`, `sandbox` 사용, `nodeIntegration` 끔, IPC 입력 검증, CSP 적용.
- 화면은 375px 폭부터 동작해야 한다.

## 완료 기준

1. 타입 체크, 린트, 단위 테스트(TypeScript, Rust)가 통과한다.
2. 세 앱의 빌드가 성공한다.
3. 세 앱을 실제로 실행해 추가·완료·수정·삭제·필터·재실행 후 복원을 확인한다. 확인하지 못한 항목은 명시한다.
4. 실행 방법과 환경별 비교를 `README.md`에 정리한다.

## 점검 결과 (2026-12-01)

| 점검 | 결과 |
|------|------|
| 타입 체크, 린트 | 통과 |
| 단위 테스트 | TypeScript 11개, Rust 2개 통과 |
| 빌드 | 웹, Electron(`.app`, `.dmg`), Tauri(`.app`, `.dmg`) 성공 |
| 개발 모드 | 세 명령 모두 실행 확인 |
| 웹앱 실행 | 추가, 완료, 수정, 삭제, 필터, 새로고침 복원, 일괄 삭제, 375px 다크 화면 확인 |
| Electron 실행 | 위 흐름(375px·다크 제외)과 재실행 복원, 깨진 파일 보호 확인 |
| Tauri 실행 | 읽기, 완료, 삭제, 필터, 일괄 삭제, 재실행 복원, 깨진 파일 보호 확인 |

### 확인하지 못한 항목

- Tauri 창에서의 글자 입력(추가, 수정): 자동화 도구의 입력이 웹뷰에 전달되지 않았다.
- 실제 한글 IME로 입력 후 Enter: 세 앱 모두 직접 확인이 필요하다. 조합 중 키 입력 처리는 단위 테스트로만 확인했다.
