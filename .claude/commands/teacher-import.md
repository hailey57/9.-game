여러 학생이 내보낸 기록(JSON 파일 또는 코드)을 선생님 화면에서 한 번에 가져와 합치는 기능을 구현합니다.

사용자가 지정한 가져오기 입력 방식(file | paste | both, 비어 있으면 both): $ARGUMENTS

## 배경

`/teacher-export`로 학생들이 각자 파일이나 코드를 만들면, 선생님은 그것들을 한 브라우저에 모아야 여러 학생을 한눈에 비교할 수 있다. 이 커맨드는 그 "모으기" 단계만 구현하며, 실제 비교 화면은 `/teacher-dashboard`에서 만든다.

## 단계

1. **[선행 조건 확인]** `js/storage.js`에 `exportStudentRecord()`가 존재하는지 확인한다(내보내기 데이터 구조 `{ studentName, exportedAt, history }`를 파악하기 위함).
   - 검증: 없으면 **1단계 실패: `/teacher-export`를 먼저 실행하세요**로 보고하고 중단한다.

2. **[인자 검증]** `$ARGUMENTS`가 `file`/`paste`/`both` 중 하나가 아니면 사용법(`/teacher-import [file|paste|both]`)을 안내하고 중단한다. 비어 있으면 `both`.

3. **[백업]** `index.html`, `js/storage.js`, `js/game.js`를 `backups/teacher-import.<YYYYMMDD-HHMMSS>/`에 백업한다.
   - 검증: 실패 시 **3단계 실패: 백업 생성 불가**로 보고하고 중단한다.

4. **[저장 위치 설계]** `LocalDataManager`에 가져온 학생 기록들을 담는 저장소를 추가한다: `localStorage` 키 `teacherRoster`에 `{ [studentName]: { studentName, exportedAt, history } }` 형태의 객체를 저장하는 `importStudentRecord(record)`와 전체를 읽는 `getTeacherRoster()` 메서드를 만든다.
   - `importStudentRecord`는 다음을 검증한 뒤에만 저장한다: `record.studentName`이 비어 있지 않은 문자열, `record.history`가 배열, 배열의 각 항목이 `totalScore`(숫자)와 `categoryStats`(객체)를 가짐. 하나라도 위반하면 저장하지 않고 실패 사유를 던진다(예외).
   - 같은 `studentName`을 다시 가져오면 기존 기록을 덮어쓰지 않고, `timestamp` 기준으로 두 `history` 배열을 합친 뒤 중복(`timestamp`가 동일한 항목)을 제거해 병합한다.
   - 검증: 형식이 어긋난 데이터(빈 배열, 필드 누락, 깨진 JSON)를 넣었을 때 `teacherRoster`가 손상되지 않고 에러만 반환하는지 코드 흐름으로 확인한다. 통과하지 못하면 **4단계 실패**로 보고하고, 3단계 백업으로 복원하는 방법을 안내한 뒤 중단한다.

5. **[파일 업로드 UI]** (`$ARGUMENTS`가 `file` 또는 `both`일 때) 선생님 모드 진입 영역에 `<input type="file" accept=".json" multiple>`을 추가한다. 선택된 각 파일을 `FileReader`로 읽어 JSON 파싱 후 `importStudentRecord()`에 순차적으로 전달한다. 파일 하나가 파싱/검증에 실패해도 나머지 파일은 계속 처리하고, 실패한 파일명과 사유를 목록으로 모아 안내한다.

6. **[코드 붙여넣기 UI]** (`$ARGUMENTS`가 `paste` 또는 `both`일 때) `<textarea>`와 "가져오기" 버튼을 추가한다. `/teacher-export`가 만든 인코딩 방식(`btoa`+`encodeURIComponent` 또는 순수 JSON)을 역으로 디코드해 `importStudentRecord()`에 전달한다. 여러 줄(학생별 코드 여러 개를 줄바꿈으로 구분)을 한 번에 붙여넣는 경우도 한 줄씩 파싱해 처리한다.

7. **[가져오기 결과 요약 UI]** 가져오기 직후 "N명 가져옴 / M건 실패" 형태의 요약을 기존 `#toast` 또는 별도 안내 영역에 표시하고, 실패 항목은 사유와 함께 목록으로 보여준다.

8. **[결과 보고]** 추가된 메서드(`importStudentRecord`, `getTeacherRoster`)와 저장 키(`teacherRoster`), 구현한 입력 방식(file/paste/both), 병합·중복 제거 규칙, 실패 처리 방식, 백업 경로를 보고한다.
