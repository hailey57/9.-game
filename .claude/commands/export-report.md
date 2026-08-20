`teacher_report.html`을 만들어 선생님 대시보드의 학생 비교 데이터를 사람이 읽을 보고서로 정리하고, 이를 CSV 또는 PDF로 저장하는 기능을 구현합니다.

사용자가 지정한 저장 형식(csv | pdf | both, 비어 있으면 both): $ARGUMENTS

## 배경

`/teacher-dashboard`가 만든 선생님 화면(`#teacher-screen`)은 브라우저 화면에서만 학생 비교 테이블을 보여준다. 이 결과를 학교 서식에 첨부하거나 인쇄해서 보관하려면 화면 밖으로 내보낼 방법이 필요하다. 이 커맨드는 그 비교 테이블을 사람이 읽기 좋은 보고서 HTML(`teacher_report.html`)로 먼저 만들고, 그 HTML을 다시 읽어(파싱해) CSV 표 데이터 또는 인쇄용 PDF로 저장하는 절차를 구현한다. 이 앱에는 서버나 PDF 생성 라이브러리가 없으므로 PDF 저장은 브라우저 인쇄(`window.print()`) 대화상자에서 "PDF로 저장"을 선택하는 방식에 의존한다.

## 단계

1. **[선행 조건 확인]** `js/storage.js`에 `getTeacherRoster()`가, `js/game.js`에 `/teacher-dashboard`가 만든 학생별 행 계산 로직(`*For(history)` 함수들, `computeStudentGrades(rows)`)과 현재 화면에 표시 중인 정렬·필터 상태(정렬 열/방향, 검색어, 카테고리 필터)가 존재하는지 확인한다.
   - 검증: 하나라도 없으면 **1단계 실패: `/teacher-dashboard`를 먼저 실행하세요**로 보고하고 중단한다.

2. **[인자 검증]** `$ARGUMENTS`가 비어 있지 않으면 `csv`/`pdf`/`both` 중 하나여야 한다. 아니면 사용법(`/export-report [csv|pdf|both]`)을 안내하고 중단한다. 비어 있으면 `both`로 취급한다.

3. **[백업]** `index.html`, `js/game.js`를 `backups/export-report.<YYYYMMDD-HHMMSS>/`에 백업한다.
   - 검증: 실패 시 **3단계 실패: 백업 생성 불가**로 보고하고 중단한다.

4. **[`teacher_report.html` 생성 함수 구현]** `js/game.js`에 `generateTeacherReportHtml(rows, meta)` 함수를 추가한다. `rows`는 현재 선생님 화면에 표시 중인(정렬·필터가 적용된) 학생별 행 배열, `meta`는 `{ generatedAt, sortColumn, sortDirection, categoryFilter, searchQuery }`다.
   - 반환값은 완전한 HTML 문서 문자열이며, 인쇄에 적합한 최소 인라인 스타일(A4 세로 기준 여백, 표 테두리, 페이지 나눔 시 `thead` 반복)을 포함하고, 제목("퀴즈 게임 선생님 보고서"), 생성 일시, 적용된 정렬/필터 조건, 그리고 `#teacher-screen`과 동일한 열(이름, 플레이 횟수, 최고 점수, 평균 점수, 전체 정답률, 최고 연속 정답, 최근 플레이 일시, 등급)을 가진 `<table>`을 담는다.
   - 학생 수가 0이면 "표시할 학생이 없습니다" 안내만 담은 문서를 반환한다(예외를 던지지 않는다).
   - 검증: 반환된 문자열이 유효한 HTML(짝이 맞는 태그, 하나의 `<table>`)이고 `rows.length`와 `<tbody>` 내 `<tr>` 개수가 일치하는지 확인한다.

5. **[`teacher_report.html` 다운로드 버튼]** `#teacher-screen`에 "보고서 생성(HTML)" 버튼을 추가한다. 클릭 시 4단계 함수의 결과를 `Blob`(`type: 'text/html'`)으로 만들어 `teacher_report.html` 파일명으로 다운로드한다(`/teacher-export`와 동일한 `<a download>` + `URL.createObjectURL` 패턴, 완료 후 `URL.revokeObjectURL`로 정리). 동시에 그 결과 문자열을 `state.lastTeacherReportHtml`(또는 동등한 모듈 변수)에 보관해 6·7단계가 "방금 만든 `teacher_report.html`을 읽어서" CSV/PDF를 만들 때 재사용하게 한다.

6. **[CSV 저장 구현]** (`$ARGUMENTS`가 `csv` 또는 `both`일 때) "CSV로 저장" 버튼을 추가한다. 클릭 시 `state.lastTeacherReportHtml`이 없으면 4단계 함수를 먼저 호출해 채운 뒤, `DOMParser`로 그 HTML 문자열을 파싱해 `<table>`의 `<thead>`/`<tbody>` 행과 셀을 순서대로 읽어(즉 "`teacher_report.html`을 읽어서") CSV 문자열로 변환하는 `teacherReportHtmlToCsv(html)` 함수를 `js/game.js`에 구현한다.
   - 셀 값에 쉼표·줄바꿈·큰따옴표가 있으면 CSV 표준대로 큰따옴표로 감싸고 내부 큰따옴표는 두 번 반복해 이스케이프한다.
   - 한글이 엑셀에서 깨지지 않도록 UTF-8 BOM(`﻿`)을 CSV 문자열 맨 앞에 붙인다.
   - `teacher-report-<YYYYMMDD>.csv` 파일명으로 `Blob`(`type: 'text/csv;charset=utf-8'`) 다운로드한다.
   - 검증: 등급 열처럼 값이 없는(`-`) 셀, 이름에 쉼표가 포함된 가상의 케이스에서도 CSV 열 개수가 헤더와 항상 일치하는지 코드 흐름으로 확인한다.

7. **[PDF 저장 구현]** (`$ARGUMENTS`가 `pdf` 또는 `both`일 때) "PDF로 저장" 버튼을 추가한다. 클릭 시 `state.lastTeacherReportHtml`이 없으면 4단계 함수를 먼저 호출해 채운 뒤, 숨겨진 `<iframe>`(또는 `window.open`으로 연 새 탭)에 그 HTML을 `srcdoc`(또는 `document.write`)으로 주입하고 로드 완료 후 `iframe.contentWindow.print()`(또는 새 탭의 `print()`)를 호출해 브라우저 인쇄 대화상자를 띄운다. 사용자가 인쇄 대상에서 "PDF로 저장"을 선택하면 실제 PDF 파일이 만들어진다.
   - 화면에는 "PDF 저장은 인쇄 대화상자에서 '대상: PDF로 저장'을 선택하세요"라는 안내 문구를 버튼 옆에 표시해, 서버 측 PDF 생성이 아님을 명시한다.
   - 인쇄 후 사용한 `iframe`은 정리(제거)한다.
   - 검증: `window.print`를 지원하지 않는 극단적 환경에서도 예외 없이 안내 메시지로 대체되는 방어 코드가 있는지 확인한다.

8. **[결과 보고]** 저장 형식(csv/pdf/both), 추가된 함수(`generateTeacherReportHtml`, `teacherReportHtmlToCsv`) 위치, 추가된 버튼 위치, 파일명 규칙, PDF 저장 방식의 한계(브라우저 인쇄 대화상자 의존, 서버/라이브러리 기반 PDF 생성 아님), 백업 경로를 보고한다.
