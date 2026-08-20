학생이 자신의 플레이 기록을 파일/코드로 내보내는 기능을 구현합니다(선생님이 여러 학생 기기의 기록을 모으는 유일한 방법).

사용자가 지정한 내보내기 방식(json | clipboard | both, 비어 있으면 both): $ARGUMENTS

## 배경

이 앱은 서버 없이 브라우저별 `localStorage`(`gameHistory` 키)에만 기록을 저장한다. 즉 학생마다 서로 다른 기기/브라우저에 기록이 흩어져 있으므로, 선생님이 한 화면에서 비교하려면 각 학생이 자신의 기록을 파일이나 텍스트 코드로 "내보내" 선생님에게 전달하는 절차가 반드시 필요하다. 이 커맨드는 `/teacher-student-id`가 추가한 `state.studentName` / `studentName` 필드가 이미 존재한다고 가정한다.

## 단계

1. **[선행 조건 확인]** `js/game.js`에 `state.studentName`과 `saveGameResult` 호출 시 `studentName` 필드가 존재하는지 확인한다.
   - 검증: 존재하지 않으면 **1단계 실패: `/teacher-student-id`를 먼저 실행하세요**로 보고하고 중단한다.

2. **[인자 검증]** `$ARGUMENTS`가 비어 있지 않으면 `json`/`clipboard`/`both` 중 하나여야 한다. 아니면 사용법(`/teacher-export [json|clipboard|both]`)을 안내하고 중단한다. 비어 있으면 `both`로 취급한다.

3. **[백업]** `index.html`, `js/game.js`를 `backups/teacher-export.<YYYYMMDD-HHMMSS>/`에 백업한다.
   - 검증: 실패 시 **3단계 실패: 백업 생성 불가**로 보고하고 중단한다.

4. **[내보내기 데이터 형식 정의]** `dataManager.getGameHistory()` 전체(현재 브라우저 = 현재 학생의 전체 기록)를 다음 구조로 감싸는 함수 `exportStudentRecord()`를 `js/storage.js`의 `LocalDataManager`에 추가한다:
   ```
   { studentName, exportedAt: ISO문자열, history: [...] }
   ```
   `studentName`은 `localStorage`의 `studentName` 키 값(없으면 "익명")을 사용한다.
   - 검증: 빈 기록(`history.length === 0`)에서도 예외 없이 유효한 객체를 반환하는지 확인한다.

5. **[JSON 파일 다운로드 구현]** (`$ARGUMENTS`가 `json` 또는 `both`일 때) 결과 화면 또는 대시보드 화면에 "기록 내보내기" 버튼을 추가한다. 클릭 시 `exportStudentRecord()` 결과를 `Blob`으로 만들어 `quiz-record-<studentName>-<YYYYMMDD>.json` 파일명으로 다운로드한다(임시 `<a download>` + `URL.createObjectURL` 패턴, 완료 후 `URL.revokeObjectURL`로 정리).

6. **[클립보드 코드 복사 구현]** (`$ARGUMENTS`가 `clipboard` 또는 `both`일 때) "기록 코드 복사" 버튼을 추가한다. `exportStudentRecord()` 결과를 `JSON.stringify` 후 `encodeURIComponent` + `btoa`로 압축된 문자열(또는 순수 JSON 문자열)로 만들어 클립보드에 복사한다. 기존 `shareResult()`가 쓰는 `navigator.clipboard` 우선 시도 + `document.execCommand('copy')` 폴백 패턴(파일:// 환경 대응)을 그대로 재사용한다. 복사 성공 시 기존 `#toast` 요소로 "기록 코드가 복사되었습니다" 안내를 띄운다.
   - 검증: `navigator.clipboard`가 없는 환경(예: `file://`)에서도 폴백이 동작하는 코드 경로인지 확인한다.

7. **[결과 보고]** 내보내기 방식(json/clipboard/both), 추가된 버튼 위치, `exportStudentRecord()` 함수 위치, 파일명 규칙, 백업 경로를 보고한다.
