퀴즈 게임의 통계(문항 데이터 통계 및 `js/storage.js` 통계 계산 로직)를 관리합니다.

사용자가 지정한 범위: $ARGUMENTS

1. `js/data.js`와 `js/storage.js`를 읽는다.
2. `$ARGUMENTS`에 따라 검토 범위를 정한다: "문항" 또는 "questions"면 3단계(문항 통계)만 수행하고, "코드" 또는 "code"면 4단계(통계 로직 검토)만 수행한다. 비어 있으면 3, 4단계를 모두 수행한다. 그 외 값이 들어오면 사용법(`/quiz-stats [문항|코드]`)을 안내하고 중단한다.
3. [문항 통계] `quizData`를 기준으로 다음을 집계해 표로 출력한다:
   - 카테고리별 문제 수(한국사/과학/세계지리/문학).
   - 카테고리별 난이도(`easy`/`medium`/`hard`) 분포와 비율(%).
   - 카테고리별 `correctAnswer` 인덱스(0~3) 분포와 비율(%), 특정 인덱스로 40% 이상 쏠리면 지적한다.
   - 전체 문제 수가 80개이고 카테고리별로 20개씩인지 검증하고, 어긋나면 구체적으로 지적한다.
4. [통계 로직 검토] `js/storage.js`의 `getBestScore`, `getPlayCount`, `getCategoryAccuracy`, `getOverallAccuracy`, `getLongestStreak`, `getScoreTrend` 함수를 읽고 다음을 점검한다:
   - `getGameHistory()`가 빈 배열일 때 각 함수가 예외 없이 안전한 기본값(0, 빈 배열 등)을 반환하는지 확인한다. 특히 `Math.max(...history.map(...))`를 쓰는 `getBestScore`, `getLongestStreak`이 빈 배열 가드(`history.length === 0` 체크)를 실제로 거치는지 코드 흐름을 따라가며 검증한다.
   - `getCategoryAccuracy`/`getOverallAccuracy`의 나눗셈에서 `total`이 0인 카테고리를 0으로 나누지 않고 0%로 처리하는지 확인한다.
   - `js/game.js`의 `renderDashboardSummary`, `renderDashboardCategoryStats`, `renderDashboard` 근처 코드가 이 함수들의 반환값을 사용하는 방식이 함수 시그니처 및 반환 형태와 일치하는지 확인한다(예: `getCategoryAccuracy()`가 배열을 반환하는데 객체처럼 접근하지 않는지).
   - 발견한 불일치나 잠재 버그가 있으면 파일:줄 번호와 함께 구체적으로 지적하고 수정 방향을 제안한다. 없으면 "이상 없음"으로 명시한다.
5. 마지막에 요약을 출력한다: (수행한 범위에 따라) 문항 통계 핵심 수치 요약, 통계 로직 검토에서 발견된 이슈 개수와 목록(또는 "이상 없음").
