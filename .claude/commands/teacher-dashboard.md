여러 학생의 성적을 한 화면에서 비교하는 실제 "선생님 모드" 화면을 구현합니다.

사용자가 지정한 기본 정렬 기준(score | accuracy | playCount, 비어 있으면 score): $ARGUMENTS

## 배경

`/teacher-import`가 만든 `dataManager.getTeacherRoster()`(학생별 `{ studentName, history }` 모음)를 화면으로 보여주는 단계다. 기존 개인 대시보드(`renderDashboard`, `#dashboard-screen`)는 "나 한 명"의 통계만 다루므로, 이 커맨드는 그 로직을 여러 학생에 재사용 가능한 형태로 리팩터링한 뒤 새 화면을 만든다.

## 단계

1. **[선행 조건 확인]** `js/storage.js`에 `getTeacherRoster()`가 존재하는지, `js/game.js`의 `renderDashboard`/`renderDashboardCategoryStats`/`renderDashboardSummary`가 어떻게 개인 통계를 렌더링하는지 읽는다.
   - 검증: `getTeacherRoster()`가 없으면 **1단계 실패: `/teacher-import`를 먼저 실행하세요**로 보고하고 중단한다.

2. **[백업]** `index.html`, `css/style.css`, `js/game.js`, `js/storage.js`를 `backups/teacher-dashboard.<YYYYMMDD-HHMMSS>/`에 백업한다.
   - 검증: 실패 시 **2단계 실패: 백업 생성 불가**로 보고하고 중단한다.

3. **[통계 로직을 기록 배열 매개변수 방식으로 리팩터링]** `LocalDataManager`의 `getCategoryAccuracy`, `getOverallAccuracy`, `getBestScore`, `getLongestStreak`, `getScoreTrend`를 "내부에서 `this.getGameHistory()`를 직접 호출"하는 대신 "기록 배열을 인자로 받는 순수 함수"로 만든다(예: `getCategoryAccuracyFor(history)`). 기존 이름(`getCategoryAccuracy()` 등)은 `return this.getCategoryAccuracyFor(this.getGameHistory())`처럼 새 함수를 호출하도록 바꿔 개인 대시보드 동작은 완전히 동일하게 유지한다.
   - 검증: 리팩터링 후에도 개인 대시보드(`#dashboard-screen`)를 열었을 때 요약 카드/카테고리 통계/추이 그래프가 리팩터링 전과 동일한 값을 보여주는지 코드 흐름으로 대조 확인한다. 값이 달라지면 **3단계 실패**로 보고하고 2단계 백업으로 복원하는 방법을 안내한 뒤 중단한다.

4. **[선생님 화면 추가]** `index.html`에 `#teacher-screen`을 추가하고, `js/game.js`의 `showScreen()` 배열(`el.startScreen, el.quizScreen, el.resultScreen, el.leaderboardScreen, el.dashboardScreen`)에 `el.teacherScreen`을 포함시킨다. 시작 화면에 "선생님 모드" 진입 버튼을 추가한다.
   - 진입 시 간단한 클라이언트 측 비밀번호 프롬프트(`prompt()` 또는 입력 필드, 실제 서버 인증이 아닌 학생의 실수 진입 방지용임을 화면 문구로 명시)를 거치도록 한다.

5. **[비교 테이블 렌더링]** `getTeacherRoster()`의 학생별 데이터를 3단계에서 만든 `*For(history)` 함수들에 각각 넣어 학생별 행을 계산한다. 각 행에 표시할 열: 이름, 플레이 횟수, 최고 점수, 평균 점수, 전체 정답률, 최고 연속 정답, 최근 플레이 일시, **등급**. `/teacher-student-id`에서 언급한 대로 `studentName`이 없는 과거 기록은 "익명"으로 표시한다.

6. **[등급(상대평가) 계산]** 등급은 절대 점수 구간이 아니라 **가져온 전체 학생 로스터 안에서의 최고 점수(score) 순위 비율**로 정한다. 검색어·카테고리 필터가 적용되어 있어도 등급 계산은 항상 필터 이전의 전체 로스터를 기준으로 하며(필터는 표시 여부만 바꾼다), 필터링된 행 목록에는 이미 계산된 등급 값만 그대로 보여준다.
   - 전체 학생을 최고 점수 기준 내림차순으로 정렬한다.
   - 동점자는 항상 같은 등급을 받아야 하므로, 동점 그룹은 그 그룹의 마지막(가장 낮은) 순위를 그룹 전체의 순위로 사용한다(예: 5명 중 공동 1등이 2명이면 둘 다 순위 2로 계산).
   - 순위를 `percentile = 순위 / 전체 학생 수`(0에 가까울수록 상위, 1이면 최하위)로 변환하고 다음 구간으로 등급을 매긴다:
     - `percentile <= 0.2` → **A** (상위 20%)
     - `0.2 < percentile <= 0.4` → **B** (상위 40%)
     - `0.4 < percentile <= 0.7` → **C** (상위 70%)
     - `percentile > 0.7` → **D** (하위 30%)
   - 가져온 학생이 1명뿐이면 상대평가 자체가 성립하지 않으므로 등급 칸에 등급 대신 `-`를 표시한다.
   - 등급 계산 로직은 `computeStudentGrades(rows)`처럼 전체 행 배열을 받아 각 행에 `grade` 필드를 채워 넣는 별도 함수로 분리해, 5단계의 행 계산과 7단계의 필터링이 서로의 등급 산정에 영향을 주지 않도록 한다.

7. **[정렬 기능]** 열 헤더 클릭 시 해당 열 기준 오름차순/내림차순 토글 정렬을 구현한다(등급 열은 A>B>C>D 순으로 정렬). `$ARGUMENTS`로 지정된 열(`score`→최고 점수, `accuracy`→전체 정답률, `playCount`→플레이 횟수 중 하나, 비어 있으면 `score`)을 최초 진입 시 내림차순 기본 정렬로 적용한다.
   - 검증: `$ARGUMENTS`가 세 값 중 하나가 아니면 사용법(`/teacher-dashboard [score|accuracy|playCount]`)을 안내하고 중단한다.

8. **[필터·검색]** 카테고리 드롭다운(한국사/과학/세계지리/문학 + 전체)으로 해당 카테고리 정답률 열을 강조/필터링하고, 이름 검색창으로 학생 행을 실시간 필터링한다. 필터링은 표시되는 행만 줄일 뿐 6단계에서 계산한 등급 값은 다시 계산하지 않는다.

9. **[학생별 상세 보기]** 행을 클릭하면 해당 학생의 카테고리별 정답률과 최근 점수 추이(기존 `renderDashboardTrend` 로직 재사용)를 펼쳐 보여준다. 상세 보기에도 6단계에서 계산된 등급을 함께 표시한다.

10. **[결과 보고]** 새로 추가된 화면/DOM 요소, 리팩터링된 함수 목록과 그 이유, 등급 계산 로직(기준 지표·구간·동점자 처리·1인 예외), 정렬/필터/상세보기 동작 방식, 개인 대시보드 회귀 테스트 결과, 백업 경로를 보고한다.

## 관련 커맨드

이 화면에 표시되는 학생 비교 테이블(정렬·필터 적용 상태 포함)을 보고서 파일(`teacher_report.html`)이나 CSV/PDF로 저장하려면 `/export-report [csv|pdf|both]`를 실행한다.
