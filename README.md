# Todo List — 웹앱 · Electron · Tauri 비교 예시

같은 기능과 화면의 Todo List를 세 가지 방식으로 실행하는 예시입니다.

기능: 추가, 완료 체크, 더블클릭 수정(Enter 저장, Esc 취소), 삭제, 전체/진행중/완료 필터, 완료 항목 일괄 삭제, 자동 저장, 라이트/다크 자동 전환.

## 구조

```mermaid
flowchart TD
    core["packages/core<br/>화면 · 상태 · TodoStorage 인터페이스"]
    core --> web["apps/web"] --> ls[("localStorage")]
    core --> el["apps/electron"] -->|preload IPC| node["Node 메인 프로세스"] --> f1[("todos.json")]
    core --> ta["apps/tauri"] -->|invoke| rs["Rust 커맨드"] --> f2[("todos.json")]
```

화면 코드는 `packages/core` 한 곳에만 있습니다. 앱마다 다른 것은 저장 방식과 실행 껍데기입니다.

| 볼 파일 | 내용 |
|---------|------|
| `packages/core/src/storage.ts` | 세 앱이 구현하는 저장 인터페이스 |
| `apps/web/src/storage.ts` | localStorage 구현 |
| `apps/electron/electron/` | 창 생성(`main.ts`), IPC 다리(`preload.ts`), 파일 저장(`fileStore.ts`) |
| `apps/tauri/src/main.ts` | `invoke` 호출 |
| `apps/tauri/src-tauri/src/` | Rust 커맨드(`lib.rs`), 파일 저장(`store.rs`) |

## 실행

필요한 것: Node 22 이상. Tauri는 추가로 Rust와 Xcode Command Line Tools(macOS).

```bash
npm install
```

| 방식 | 개발 모드 | 빌드 | 결과물 위치 |
|------|-----------|------|-------------|
| 웹앱 | `npm run dev:web` | `npm run build:web` | `apps/web/dist/` |
| Electron | `npm run dev:electron` | `npm run build:electron` | `apps/electron/release/` |
| Tauri | `npm run dev:tauri` | `npm run build:tauri` | `apps/tauri/src-tauri/target/release/bundle/` |

- 웹앱 빌드 결과는 `file://`로 직접 열지 말고 `npm run preview -w @todo/web` 또는 정적 웹 서버로 띄웁니다.
- PWA 기능은 빌드본에서만 동작하고 개발 모드에서는 꺼져 있습니다.
- Electron 개발 모드에서 화면 코드는 즉시 반영되지만, 메인 프로세스 코드는 다시 실행해야 반영됩니다.

## 웹앱(PWA) 설치와 오프라인

한 번 접속하면 정적 파일이 저장되어, 이후에는 서버나 네트워크가 없어도 열립니다.

| 환경 | 설치 방법 |
|------|-----------|
| Chrome, Edge (데스크톱) | 주소창 오른쪽의 설치 아이콘 |
| Safari (macOS) | 파일 > Dock에 추가 |
| Safari (iPhone, iPad) | 공유 > 홈 화면에 추가 |
| Chrome (Android) | 메뉴 > 앱 설치 또는 홈 화면에 추가 |

- `localhost`가 아닌 주소로 배포하려면 HTTPS가 필요합니다.
- 새 버전은 접속할 때 자동으로 받고, 그다음에 화면을 열거나 새로고침하면 반영됩니다.
- 배포 서버에서 `sw.js`를 오래 캐시하지 않도록 설정합니다.
- 설정은 `apps/web/vite.config.ts`, 아이콘은 `apps/web/public/`에 있습니다.

## 점검

```bash
npm run typecheck
npm run lint
npm test
npm run test:rust
```

## 비교

크기는 2026-12-01에 macOS(Apple Silicon)에서 빌드해 잰 값입니다.

| 항목 | 웹앱 | Electron | Tauri |
|------|------|----------|-------|
| 설치 파일(DMG) | 해당 없음 | 약 114MB | 약 1.4MB |
| 앱 크기 | JS·CSS 약 226KB | 약 257MB | 약 3.1MB |
| 화면 엔진 | 사용자의 브라우저 | 앱에 포함된 Chromium | OS 웹뷰(macOS는 WebKit) |
| 로컬 작업 언어 | 없음 | JavaScript/TypeScript (Node) | Rust |
| 오프라인 실행 | 가능 (PWA, 한 번 접속한 뒤) | 가능 | 가능 |
| 데이터 위치 | 브라우저 localStorage | `~/Library/Application Support/Todo Electron/todos.json` | `~/Library/Application Support/com.duck3x.TodoTauri/todos.json` |
| 배포 | HTTPS 웹 서버 업로드 | OS별 설치 파일 | OS별 설치 파일 |

선택 기준:

- **웹앱(PWA)**: 링크로 바로 쓰게 하면서, 원하면 설치와 오프라인 사용도 지원할 때.
- **Electron**: Node 생태계를 그대로 쓰고, OS에 상관없이 같은 화면 엔진이 필요할 때.
- **Tauri**: 설치 파일이 작아야 하고 Rust를 쓸 수 있을 때. OS마다 웹뷰가 달라 화면 확인이 필요합니다.

## 제한 사항

- 세 앱은 데이터를 서로 공유하지 않습니다.
- 웹앱을 여러 탭에서 열면 마지막에 저장한 탭의 목록이 남습니다.
- 서명·공증을 하지 않은 빌드라, 다른 Mac에 전달하면 Gatekeeper가 실행을 막습니다.
- Windows·Linux 빌드는 만들거나 확인하지 않았습니다.
