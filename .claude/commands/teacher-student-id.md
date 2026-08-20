선생님 모드의 전제 조건인 학생 식별 정보(이름)를 게임 흐름과 저장 데이터에 추가합니다.

사용자가 지정한 이름 입력란 안내 문구(선택): $ARGUMENTS

## 배경

현재 `js/storage.js`의 `saveGameResult`가 저장하는 기록에는 학생을 구분할 필드가 전혀 없다(누가 플레이했는지 알 수 없음). 여러 학생의 성적을 비교하려면 가장 먼저 "이 기록이 누구의 것인가"를 저장해야 한다. 이 커맨드는 그 기반 작업만 수행하며, 내보내기/가져오기/대시보드는 각각 `/teacher-export`, `/teacher-import`, `/teacher-dashboard`에서 다룬다.

## 단계

1. **[현황 파악]** `index.html`의 `#start-screen` 마크업, `js/game.js`의 `el` 캐시 객체 정의부, `initGame()`, `endGame()` 내부 `dataManager.saveGameResult({...})` 호출부를 읽는다.
   - 검증: `saveGameResult` 호출부와 저장되는 필드 목록(`mode`, `category`, `difficulty`, `totalScore`, `correctCount`, `longestStreak`, `categoryStats` 등)을 정확히 파악하지 못하면 **1단계 실패**로 보고하고 중단한다.

2. **[백업]** `index.html`, `js/game.js`를 `backups/teacher-student-id.<YYYYMMDD-HHMMSS>/`에 복사해 백업한다(`backups/` 폴더가 없으면 새로 만든다).
   - 검증: 백업 생성/쓰기가 실패하면 **2단계 실패: 백업 생성 불가**로 보고하고 중단한다(원본 미수정 상태이므로 안전).

3. **[입력 UI 추가]** `#start-screen`에 텍스트 입력 필드(예: `id="student-name-input"`, `placeholder`는 `$ARGUMENTS`가 있으면 그 값, 없으면 "이름을 입력하세요")를 게임 시작 버튼 위에 추가한다. `el` 캐시 객체에 `studentNameInput`을 등록한다.
   - 페이지 로드 시 `localStorage`(`studentName` 키)에 저장된 이전 입력값이 있으면 입력란에 자동 채운다(테마/사운드 설정 로딩과 동일한 패턴).
   - `initGame()`에서 값이 비어 있으면 기본값 `"익명"`을 사용하고, 값이 있으면 트리밍 후 `localStorage.setItem("studentName", ...)`로 저장한다. 이 값을 `state.studentName`으로 보관한다.
   - 검증: 이름을 입력하지 않아도 기존처럼 게임이 정상 시작되는지 확인한다(필수 입력으로 막지 않는다 — 값이 없으면 "익명"으로 대체).

4. **[저장 스키마 확장]** `endGame()`의 `dataManager.saveGameResult({...})` 호출에 `studentName: state.studentName` 필드를 추가한다.
   - `js/storage.js`의 기존 함수(`getBestScore`, `getLeaderboard`, `getCategoryAccuracy` 등)는 `studentName` 필드 유무와 무관하게 동작해야 하므로 로직을 변경하지 않는다(이미 없는 필드를 참조하지 않으므로 그대로 두면 안전함을 확인만 한다).
   - `studentName`이 없는(마이그레이션 이전) 과거 기록을 읽는 코드가 있다면 `entry.studentName || "익명"` 형태로 안전하게 처리되도록 표시해 두되, 실제 폴백 로직 구현은 `/teacher-dashboard`에서 다룬다는 점을 주석 없이 코드로만 반영한다.
   - 검증: 새로 게임을 완료했을 때 `localStorage`의 `gameHistory`에 저장되는 최신 항목에 `studentName` 필드가 정확히 포함되는지 코드 흐름으로 확인한다. 필드가 누락되면 **4단계 실패**로 원인을 보고하고, 3단계에서 만든 백업으로 복원하는 방법을 안내한 뒤 중단한다.

5. **[결과 보고]** 다음을 포함해 보고한다: 수정한 파일 목록, 추가된 DOM 요소/필드명, `saveGameResult`에 추가된 필드, 백업 경로, 기존 기능(테마/사운드/리더보드/대시보드) 회귀 여부 점검 결과.
