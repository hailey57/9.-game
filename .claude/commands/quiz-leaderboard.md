퀴즈 게임의 순위 시스템(리더보드)을 관리합니다.

사용자가 지정한 기간: $ARGUMENTS

1. `js/storage.js`의 `getLeaderboard(period)`, `isSameDay`와 `js/game.js`의 `renderLeaderboard`, `openLeaderboard` 관련 코드를 읽는다.
2. `$ARGUMENTS`가 비어 있지 않으면 `daily`/`weekly`/`allTime` 중 하나여야 한다. 해당하지 않으면 사용법(`/quiz-leaderboard [daily|weekly|allTime]`)을 안내하고 중단한다. 비어 있으면 세 기간을 모두 점검 대상으로 삼는다.
3. 점검 대상 기간별로 `getLeaderboard`의 필터링 로직을 확인한다:
   - `daily`: `now - t <= DAY_MS`와 `isSameDay(t, now)` 두 조건을 함께 쓰는 이유(자정 근처에 24시간 이내이지만 날짜가 다른 기록, 또는 날짜는 같지만 24시간을 넘는 기록을 배제하기 위함)를 코드 기준으로 설명하고, 실제로 자정 직후/직전 기록이 의도대로 daily에 포함/제외되는지 예시 타임스탬프로 검증한다.
   - `weekly`: `7 * DAY_MS` 슬라이딩 윈도우가 특정 요일 기준(예: 월요일 시작) 주간이 아니라 현재 시각 기준 최근 7일 롤링 윈도우임을 확인한다.
   - `allTime`: 별도 필터 없이 전체 `getGameHistory()`를 대상으로 하는지 확인한다.
4. 정렬 및 동점 처리를 점검한다: `totalScore` 내림차순 정렬 후 `slice(0, 10)`으로 상위 10개만 반환하는데, 동점자 간 2차 정렬 기준(예: 정답률, 타임스탬프)이 없다는 점을 지적하고 실제로 순위 역전/뒤섞임이 문제가 될 수 있는지 판단해 개선 필요 여부를 제안한다.
5. `js/game.js`의 `renderLeaderboard` 렌더링 로직을 확인한다:
   - 리더보드가 비어 있을 때(`entries.length === 0`) "기록이 없습니다." 안내가 정상적으로 표시되는지 확인한다.
   - 각 항목의 순위 번호(`index + 1`), `formatEntryLabel(entry)`로 표시되는 모드/카테고리 라벨, 정답률, 날짜, 점수 표시가 `getLeaderboard`가 반환하는 데이터 구조와 일치하는지 확인한다.
   - `openLeaderboard`가 탭 버튼 활성 상태를 `allTime` 기준으로 초기화하고 `renderLeaderboard("allTime")`을 호출하는 흐름이 `el.tabBtns`의 `data-period` 값들과 일치하는지 확인한다.
6. 발견한 버그·불일치·개선점을 표(항목 | 위치(파일:줄) | 문제점 | 제안)로 정리해 출력한다. 문제가 없으면 "이상 없음"으로 명시한다.
7. 마지막에 요약을 출력한다: 점검한 기간 범위, 발견된 이슈 개수, 즉시 수정이 필요한 항목 목록(있는 경우).
