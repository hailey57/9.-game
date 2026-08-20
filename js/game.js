// 2단계: 점수 시스템 및 게임 모드 확장 / 3단계: 저장·순위·통계·UX 확장 - 게임 진행 로직

const CATEGORIES = ["한국사", "과학", "세계지리", "문학"];

const GAME_MODES = {
  full: { questions: 80, timeLimit: null },
  category: { questions: 20, timeLimit: null },
  speed: { questions: 20, timeLimit: 15 } // 문제당 15초
};

const MAX_HINTS = 3;
const TEACHER_PASSWORD = "teacher1234";

const scoreManager = new ScoreManager();
const dataManager = new LocalDataManager();

const teacherState = {
  sortColumn: "score",
  sortDir: "desc",
  search: "",
  category: "all",
  selectedStudent: null,
  unlocked: false
};

const state = {
  mode: "full",
  category: "all",
  difficulty: "all",
  questions: [],
  currentIndex: 0,
  correctCount: 0,
  answered: false,
  paused: false,

  totalScore: 0,
  consecutiveCorrect: 0,
  longestStreak: 0,
  hintsRemaining: MAX_HINTS,
  hintUsedThisQuestion: false,

  timeLimit: null,
  secondsElapsed: 0,
  timerId: null,
  responseTimes: [],
  categoryStats: {},
  studentName: "익명"
};

let soundEnabled = localStorage.getItem("soundEnabled") !== "false";
let audioCtx = null;
let toastTimer = null;

const el = {
  themeToggleBtn: document.getElementById("theme-toggle-btn"),
  soundToggleBtn: document.getElementById("sound-toggle-btn"),
  startScreen: document.getElementById("start-screen"),
  quizScreen: document.getElementById("quiz-screen"),
  resultScreen: document.getElementById("result-screen"),
  leaderboardScreen: document.getElementById("leaderboard-screen"),
  dashboardScreen: document.getElementById("dashboard-screen"),
  teacherScreen: document.getElementById("teacher-screen"),
  bestScoreDisplay: document.getElementById("best-score-display"),
  studentNameInput: document.getElementById("student-name-input"),
  modeRadios: document.querySelectorAll('input[name="mode"]'),
  categoryField: document.getElementById("category-field"),
  categorySelect: document.getElementById("category-select"),
  difficultySelect: document.getElementById("difficulty-select"),
  startBtn: document.getElementById("start-btn"),
  leaderboardNavBtn: document.getElementById("leaderboard-nav-btn"),
  dashboardNavBtn: document.getElementById("dashboard-nav-btn"),
  progressText: document.getElementById("progress-text"),
  progressFill: document.getElementById("progress-fill"),
  categoryBadge: document.getElementById("category-badge"),
  scoreDisplay: document.getElementById("score-display"),
  streakDisplay: document.getElementById("streak-display"),
  timerDisplay: document.getElementById("timer-display"),
  hintBtn: document.getElementById("hint-btn"),
  hintCount: document.getElementById("hint-count"),
  pauseBtn: document.getElementById("pause-btn"),
  pauseOverlay: document.getElementById("pause-overlay"),
  resumeBtn: document.getElementById("resume-btn"),
  questionText: document.getElementById("question-text"),
  optionsList: document.getElementById("options-list"),
  feedback: document.getElementById("feedback"),
  nextBtn: document.getElementById("next-btn"),
  resultScore: document.getElementById("result-score"),
  resultAccuracy: document.getElementById("result-accuracy"),
  resultStreak: document.getElementById("result-streak"),
  resultAvgTime: document.getElementById("result-avg-time"),
  resultCategoryStats: document.getElementById("result-category-stats"),
  restartBtn: document.getElementById("restart-btn"),
  shareBtn: document.getElementById("share-btn"),
  tabBtns: document.querySelectorAll(".tab-btn"),
  leaderboardList: document.getElementById("leaderboard-list"),
  leaderboardBackBtn: document.getElementById("leaderboard-back-btn"),
  dashboardSummary: document.getElementById("dashboard-summary"),
  dashboardCategoryStats: document.getElementById("dashboard-category-stats"),
  dashboardTrend: document.getElementById("dashboard-trend"),
  exportJsonBtn: document.getElementById("export-json-btn"),
  exportClipboardBtn: document.getElementById("export-clipboard-btn"),
  dashboardBackBtn: document.getElementById("dashboard-back-btn"),
  teacherNavBtn: document.getElementById("teacher-nav-btn"),
  teacherImportFileInput: document.getElementById("teacher-import-file-input"),
  teacherImportPasteInput: document.getElementById("teacher-import-paste-input"),
  teacherImportPasteBtn: document.getElementById("teacher-import-paste-btn"),
  teacherImportSummary: document.getElementById("teacher-import-summary"),
  teacherSearchInput: document.getElementById("teacher-search-input"),
  teacherCategoryFilter: document.getElementById("teacher-category-filter"),
  teacherRosterTable: document.getElementById("teacher-roster-table"),
  teacherRosterTbody: document.getElementById("teacher-roster-tbody"),
  teacherRosterEmpty: document.getElementById("teacher-roster-empty"),
  teacherStudentDetail: document.getElementById("teacher-student-detail"),
  teacherDetailName: document.getElementById("teacher-detail-name"),
  teacherDetailCategoryStats: document.getElementById("teacher-detail-category-stats"),
  teacherDetailTrend: document.getElementById("teacher-detail-trend"),
  teacherBackBtn: document.getElementById("teacher-back-btn"),
  toast: document.getElementById("toast")
};

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function showScreen(screen) {
  [
    el.startScreen,
    el.quizScreen,
    el.resultScreen,
    el.leaderboardScreen,
    el.dashboardScreen,
    el.teacherScreen
  ].forEach((s) => s.classList.add("hidden"));
  screen.classList.remove("hidden");
}

function getSelectedMode() {
  return document.querySelector('input[name="mode"]:checked').value;
}

function updateCategoryFieldVisibility() {
  el.categoryField.classList.toggle("hidden", getSelectedMode() !== "category");
}

function refreshBestScore() {
  const playCount = dataManager.getPlayCount();
  el.bestScoreDisplay.textContent = playCount > 0 ? `개인 최고 기록: ${dataManager.getBestScore()}점` : "";
}

function filterByDifficulty(pool) {
  const difficulty = el.difficultySelect.value;
  if (difficulty === "all") return pool;
  return pool.filter((q) => q.difficulty === difficulty);
}

function initGame() {
  const trimmedName = el.studentNameInput.value.trim();
  state.studentName = trimmedName || "익명";
  localStorage.setItem("studentName", state.studentName);

  state.mode = getSelectedMode();
  state.difficulty = el.difficultySelect.value;
  const modeConfig = GAME_MODES[state.mode];
  state.timeLimit = modeConfig.timeLimit;

  if (state.mode === "category") {
    state.category = el.categorySelect.value;
    state.questions = filterByDifficulty(quizData.filter((q) => q.category === state.category));
  } else if (state.mode === "speed") {
    state.category = "all";
    const pool = filterByDifficulty(quizData);
    state.questions = shuffleArray([...pool]).slice(0, modeConfig.questions);
  } else {
    state.category = "all";
    state.questions = filterByDifficulty([...quizData]);
  }

  if (state.questions.length === 0) {
    alert("선택한 조건에 해당하는 문제가 없습니다. 다른 난이도나 카테고리를 선택해주세요.");
    return;
  }

  state.currentIndex = 0;
  state.correctCount = 0;
  state.answered = false;
  state.paused = false;
  state.totalScore = 0;
  state.consecutiveCorrect = 0;
  state.longestStreak = 0;
  state.hintsRemaining = MAX_HINTS;
  state.hintUsedThisQuestion = false;
  state.responseTimes = [];
  state.categoryStats = {};
  state.secondsElapsed = 0;

  el.hintCount.textContent = state.hintsRemaining;
  el.hintBtn.disabled = false;
  el.pauseBtn.disabled = false;
  el.pauseOverlay.classList.add("hidden");

  showScreen(el.quizScreen);
  loadQuestion();
}

function loadQuestion() {
  state.answered = false;
  state.paused = false;
  state.hintUsedThisQuestion = false;
  state.secondsElapsed = 0;

  el.nextBtn.classList.add("hidden");
  el.feedback.classList.add("hidden");
  el.feedback.textContent = "";
  el.hintBtn.disabled = state.hintsRemaining <= 0;
  el.pauseBtn.disabled = false;
  el.pauseOverlay.classList.add("hidden");

  const q = state.questions[state.currentIndex];
  const total = state.questions.length;

  el.progressText.textContent = `${state.currentIndex + 1} / ${total}`;
  el.progressFill.style.width = `${((state.currentIndex + 1) / total) * 100}%`;
  el.categoryBadge.textContent = q.category;
  el.questionText.textContent = q.question;
  updateScoreDisplay();
  updateStreakDisplay();

  el.optionsList.innerHTML = "";
  q.options.forEach((optionText, index) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = optionText;
    btn.addEventListener("click", () => handleAnswer(index));
    li.appendChild(btn);
    el.optionsList.appendChild(li);
  });

  startTimer();
}

function startTimer() {
  clearInterval(state.timerId);
  el.timerDisplay.classList.remove("hidden");
  el.timerDisplay.textContent = state.timeLimit
    ? `남은 시간: ${state.timeLimit}초`
    : `경과 시간: 0초`;
  state.timerId = setInterval(tickTimer, 1000);
}

function tickTimer() {
  if (state.paused || state.answered) return;
  state.secondsElapsed += 1;

  if (state.timeLimit) {
    const remaining = state.timeLimit - state.secondsElapsed;
    el.timerDisplay.textContent = `남은 시간: ${Math.max(remaining, 0)}초`;
    if (remaining <= 0) handleTimeout();
  } else {
    el.timerDisplay.textContent = `경과 시간: ${state.secondsElapsed}초`;
  }
}

function stopTimer() {
  clearInterval(state.timerId);
  state.timerId = null;
}

function handleTimeout() {
  if (state.answered) return;
  handleAnswer(-1);
}

function recordCategoryStat(category, isCorrect) {
  if (!state.categoryStats[category]) {
    state.categoryStats[category] = { correct: 0, total: 0 };
  }
  state.categoryStats[category].total += 1;
  if (isCorrect) state.categoryStats[category].correct += 1;
}

function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  return audioCtx;
}

function playTone(frequency, duration) {
  if (!soundEnabled) return;
  try {
    const ctx = getAudioContext();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  } catch (e) {
    // 오디오를 지원하지 않는 환경에서는 조용히 무시한다.
  }
}

function handleAnswer(selectedIndex) {
  if (state.answered) return;
  state.answered = true;
  stopTimer();
  el.hintBtn.disabled = true;
  el.pauseBtn.disabled = true;

  const q = state.questions[state.currentIndex];
  const isCorrect = selectedIndex === q.correctAnswer;
  const timeSpent = state.secondsElapsed;

  recordCategoryStat(q.category, isCorrect);
  state.responseTimes.push(timeSpent);

  if (isCorrect) {
    state.correctCount += 1;
    state.consecutiveCorrect += 1;
    state.longestStreak = Math.max(state.longestStreak, state.consecutiveCorrect);
  } else {
    state.consecutiveCorrect = 0;
  }

  playTone(isCorrect ? 880 : 220, isCorrect ? 0.15 : 0.25);

  const gained = scoreManager.calculateScore(
    isCorrect,
    timeSpent,
    state.consecutiveCorrect,
    state.hintUsedThisQuestion
  );
  state.totalScore += gained;
  updateScoreDisplay();
  updateStreakDisplay();

  const buttons = el.optionsList.querySelectorAll(".option-btn");
  buttons.forEach((btn, index) => {
    btn.disabled = true;
    if (index === q.correctAnswer) btn.classList.add("correct");
    if (index === selectedIndex && !isCorrect) btn.classList.add("incorrect");
  });

  showFeedback(isCorrect, q.explanation, gained);
}

function showFeedback(isCorrect, explanation, gained) {
  el.feedback.classList.remove("hidden");
  el.feedback.classList.toggle("feedback-correct", isCorrect);
  el.feedback.classList.toggle("feedback-incorrect", !isCorrect);
  const scoreText = isCorrect ? ` (+${gained}점)` : "";
  el.feedback.textContent = `${isCorrect ? "정답입니다!" : "오답입니다."}${scoreText} ${explanation}`;
  el.nextBtn.classList.remove("hidden");
}

function updateScoreDisplay() {
  el.scoreDisplay.textContent = `점수: ${state.totalScore}`;
}

function updateStreakDisplay() {
  el.streakDisplay.textContent = `연속: ${state.consecutiveCorrect}`;
}

function useHint() {
  if (state.answered || state.paused) return;
  if (state.hintsRemaining <= 0 || state.hintUsedThisQuestion) return;

  const q = state.questions[state.currentIndex];
  const buttons = Array.from(el.optionsList.querySelectorAll(".option-btn"));
  const wrongIndexes = buttons
    .map((_, index) => index)
    .filter((index) => index !== q.correctAnswer && !buttons[index].disabled);

  shuffleArray(wrongIndexes);
  wrongIndexes.slice(0, 2).forEach((index) => {
    buttons[index].disabled = true;
    buttons[index].classList.add("eliminated");
  });

  state.hintsRemaining -= 1;
  state.hintUsedThisQuestion = true;
  el.hintCount.textContent = state.hintsRemaining;
  el.hintBtn.disabled = state.hintsRemaining <= 0;
}

function pauseGame() {
  if (state.answered || state.paused) return;
  state.paused = true;
  el.pauseOverlay.classList.remove("hidden");
  el.pauseBtn.disabled = true;
}

function resumeGame() {
  state.paused = false;
  el.pauseOverlay.classList.add("hidden");
  el.pauseBtn.disabled = false;
}

function nextQuestion() {
  state.currentIndex += 1;
  if (state.currentIndex < state.questions.length) {
    loadQuestion();
  } else {
    endGame();
  }
}

function endGame() {
  stopTimer();
  el.timerDisplay.classList.add("hidden");

  const total = state.questions.length;
  const accuracy = Math.round((state.correctCount / total) * 100);
  const avgTimeNum = state.responseTimes.length
    ? state.responseTimes.reduce((sum, t) => sum + t, 0) / state.responseTimes.length
    : 0;
  const avgTime = avgTimeNum.toFixed(1);

  el.resultScore.textContent = `${state.totalScore}점 (${state.correctCount} / ${total})`;
  el.resultAccuracy.textContent = `정답률: ${accuracy}%`;
  el.resultStreak.textContent = `최고 연속 정답: ${state.longestStreak}회`;
  el.resultAvgTime.textContent = `평균 응답 시간: ${avgTime}초`;

  el.resultCategoryStats.innerHTML = "";
  Object.entries(state.categoryStats).forEach(([category, stat]) => {
    const li = document.createElement("li");
    li.textContent = `${category}: ${stat.correct} / ${stat.total}`;
    el.resultCategoryStats.appendChild(li);
  });

  dataManager.saveGameResult({
    studentName: state.studentName,
    mode: state.mode,
    category: state.category,
    difficulty: state.difficulty,
    totalScore: state.totalScore,
    correctCount: state.correctCount,
    total,
    accuracy,
    longestStreak: state.longestStreak,
    avgResponseTime: avgTimeNum,
    categoryStats: state.categoryStats
  });

  showScreen(el.resultScreen);
}

// ===== 테마 =====

function applyTheme(theme) {
  if (theme === "light") {
    document.documentElement.setAttribute("data-theme", "light");
    el.themeToggleBtn.textContent = "🌙";
    el.themeToggleBtn.setAttribute("aria-pressed", "true");
  } else {
    document.documentElement.removeAttribute("data-theme");
    el.themeToggleBtn.textContent = "☀️";
    el.themeToggleBtn.setAttribute("aria-pressed", "false");
  }
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  const next = current === "light" ? "dark" : "light";
  localStorage.setItem("theme", next);
  applyTheme(next);
}

// ===== 사운드 토글 =====

function applySoundUI(enabled) {
  el.soundToggleBtn.textContent = enabled ? "🔊" : "🔇";
  el.soundToggleBtn.setAttribute("aria-pressed", String(enabled));
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  localStorage.setItem("soundEnabled", String(soundEnabled));
  applySoundUI(soundEnabled);
}

// ===== 리더보드 =====

function formatEntryLabel(entry) {
  if (entry.mode === "category") return entry.category;
  if (entry.mode === "speed") return "스피드";
  return "전체";
}

function renderLeaderboard(period) {
  const entries = dataManager.getLeaderboard(period);
  el.leaderboardList.innerHTML = "";

  if (entries.length === 0) {
    const li = document.createElement("li");
    li.className = "leaderboard-empty";
    li.textContent = "기록이 없습니다.";
    el.leaderboardList.appendChild(li);
    return;
  }

  entries.forEach((entry, index) => {
    const date = new Date(entry.timestamp);
    const dateStr = `${date.getMonth() + 1}/${date.getDate()}`;

    const li = document.createElement("li");

    const rank = document.createElement("span");
    rank.className = "leaderboard-rank";
    rank.textContent = `${index + 1}`;

    const info = document.createElement("span");
    info.className = "leaderboard-info";
    info.textContent = `${formatEntryLabel(entry)} · 정답률 ${entry.accuracy}% · ${dateStr}`;

    const score = document.createElement("span");
    score.className = "leaderboard-score";
    score.textContent = `${entry.totalScore}점`;

    li.appendChild(rank);
    li.appendChild(info);
    li.appendChild(score);
    el.leaderboardList.appendChild(li);
  });
}

function openLeaderboard() {
  el.tabBtns.forEach((btn) => btn.classList.toggle("active", btn.dataset.period === "allTime"));
  showScreen(el.leaderboardScreen);
  renderLeaderboard("allTime");
}

// ===== 통계 대시보드 =====

function renderDashboardSummary() {
  const cards = [
    { label: "플레이 횟수", value: `${dataManager.getPlayCount()}회` },
    { label: "전체 정답률", value: `${dataManager.getOverallAccuracy()}%` },
    { label: "최고 점수", value: `${dataManager.getBestScore()}점` },
    { label: "최고 연속 정답", value: `${dataManager.getLongestStreak()}회` }
  ];

  el.dashboardSummary.innerHTML = "";
  cards.forEach((card) => {
    const div = document.createElement("div");
    div.className = "dashboard-card";

    const value = document.createElement("div");
    value.className = "value";
    value.textContent = card.value;

    const label = document.createElement("div");
    label.className = "label";
    label.textContent = card.label;

    div.appendChild(value);
    div.appendChild(label);
    el.dashboardSummary.appendChild(div);
  });
}

function renderDashboardCategoryStats() {
  el.dashboardCategoryStats.innerHTML = "";
  const categoryAccuracy = dataManager.getCategoryAccuracy();

  if (categoryAccuracy.length === 0) {
    const li = document.createElement("li");
    li.className = "leaderboard-empty";
    li.textContent = "아직 플레이 기록이 없습니다.";
    el.dashboardCategoryStats.appendChild(li);
    return;
  }

  categoryAccuracy.forEach((c) => {
    const li = document.createElement("li");

    const row = document.createElement("div");
    row.className = "stat-bar-row";

    const name = document.createElement("span");
    name.className = "name";
    name.textContent = c.category;

    const bar = document.createElement("span");
    bar.className = "stat-bar";
    const fill = document.createElement("span");
    fill.className = "stat-bar-fill";
    fill.style.width = `${c.accuracy}%`;
    bar.appendChild(fill);

    const pct = document.createElement("span");
    pct.className = "pct";
    pct.textContent = `${c.accuracy}%`;

    row.appendChild(name);
    row.appendChild(bar);
    row.appendChild(pct);
    li.appendChild(row);
    el.dashboardCategoryStats.appendChild(li);
  });
}

function renderTrendChartInto(container, trend) {
  container.innerHTML = "";

  if (trend.length === 0) {
    const p = document.createElement("p");
    p.className = "trend-empty";
    p.textContent = "아직 점수 기록이 없습니다.";
    container.appendChild(p);
    return;
  }

  const width = 300;
  const height = 70;
  const scores = trend.map((t) => t.totalScore);
  const max = Math.max(...scores, 1);
  const min = Math.min(...scores, 0);
  const range = max - min || 1;
  const stepX = trend.length > 1 ? width / (trend.length - 1) : 0;

  const points = scores
    .map((score, index) => {
      const x = trend.length > 1 ? index * stepX : width / 2;
      const y = height - ((score - min) / range) * height;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("preserveAspectRatio", "none");

  const polyline = document.createElementNS(svgNS, "polyline");
  polyline.setAttribute("points", points);
  polyline.style.fill = "none";
  polyline.style.stroke = "var(--accent)";
  polyline.style.strokeWidth = "2";

  svg.appendChild(polyline);
  container.appendChild(svg);
}

function renderTrendChart() {
  renderTrendChartInto(el.dashboardTrend, dataManager.getScoreTrend(10));
}

function renderDashboard() {
  renderDashboardSummary();
  renderDashboardCategoryStats();
  renderTrendChart();
}

// ===== 기록 내보내기 =====

function formatDateForFilename(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

function exportRecordAsJson() {
  const record = dataManager.exportStudentRecord();
  const json = JSON.stringify(record, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const filename = `quiz-record-${record.studentName}-${formatDateForFilename(new Date())}.json`;

  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function exportRecordToClipboard() {
  const record = dataManager.exportStudentRecord();
  const code = btoa(encodeURIComponent(JSON.stringify(record)));

  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(code);
      showToast("기록 코드가 복사되었습니다.");
      return;
    } catch (e) {
      // 아래 폴백으로 이어진다.
    }
  }
  showToast(fallbackCopy(code) ? "기록 코드가 복사되었습니다." : "복사에 실패했습니다.");
}

// ===== 선생님 모드: 가져오기 =====

function decodeImportCode(code) {
  const trimmed = code.trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed);
  } catch (e) {
    // 순수 JSON이 아니면 아래에서 인코딩된 코드로 시도한다.
  }
  try {
    return JSON.parse(decodeURIComponent(atob(trimmed)));
  } catch (e) {
    return null;
  }
}

function renderImportSummary(successNames, failures) {
  const parts = [`${successNames.length}명 가져옴`, `${failures.length}건 실패`];
  el.teacherImportSummary.innerHTML = "";

  const summaryLine = document.createElement("p");
  summaryLine.textContent = parts.join(" / ");
  el.teacherImportSummary.appendChild(summaryLine);

  if (failures.length > 0) {
    const ul = document.createElement("ul");
    failures.forEach((f) => {
      const li = document.createElement("li");
      li.textContent = `${f.label}: ${f.reason}`;
      ul.appendChild(li);
    });
    el.teacherImportSummary.appendChild(ul);
  }

  showToast(`${successNames.length}명 가져옴 / ${failures.length}건 실패`);
}

function importParsedRecord(parsed, label, successNames, failures) {
  if (!parsed) {
    failures.push({ label, reason: "JSON/코드 형식을 해석할 수 없습니다." });
    return;
  }
  try {
    dataManager.importStudentRecord(parsed);
    successNames.push(parsed.studentName);
  } catch (e) {
    failures.push({ label, reason: e.message || "가져오기 실패" });
  }
}

function handleFileImport() {
  const files = Array.from(el.teacherImportFileInput.files || []);
  if (files.length === 0) return;

  const successNames = [];
  const failures = [];
  let remaining = files.length;

  files.forEach((file) => {
    const reader = new FileReader();
    reader.onload = () => {
      let parsed = null;
      try {
        parsed = JSON.parse(reader.result);
      } catch (e) {
        parsed = null;
      }
      importParsedRecord(parsed, file.name, successNames, failures);
      remaining -= 1;
      if (remaining === 0) {
        renderImportSummary(successNames, failures);
        renderTeacherRoster();
        el.teacherImportFileInput.value = "";
      }
    };
    reader.onerror = () => {
      failures.push({ label: file.name, reason: "파일을 읽을 수 없습니다." });
      remaining -= 1;
      if (remaining === 0) {
        renderImportSummary(successNames, failures);
        renderTeacherRoster();
        el.teacherImportFileInput.value = "";
      }
    };
    reader.readAsText(file);
  });
}

function handlePasteImport() {
  const lines = el.teacherImportPasteInput.value.split("\n").map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) return;

  const successNames = [];
  const failures = [];

  lines.forEach((line, index) => {
    const parsed = decodeImportCode(line);
    importParsedRecord(parsed, `코드 ${index + 1}`, successNames, failures);
  });

  renderImportSummary(successNames, failures);
  renderTeacherRoster();
  el.teacherImportPasteInput.value = "";
}

function computeStudentRow(studentName, record) {
  const history = record.history || [];
  const overallAccuracy = dataManager.getOverallAccuracyFor(history);
  const bestScore = dataManager.getBestScoreFor(history);
  const longestStreak = dataManager.getLongestStreakFor(history);
  const avgScore = history.length
    ? Math.round(history.reduce((sum, h) => sum + (h.totalScore || 0), 0) / history.length)
    : 0;
  const lastPlayedTime = history.length
    ? Math.max(...history.map((h) => new Date(h.timestamp).getTime()))
    : 0;
  const categoryAccuracy = dataManager.getCategoryAccuracyFor(history);

  return {
    studentName: studentName || "익명",
    playCount: history.length,
    score: bestScore,
    avgScore,
    accuracy: overallAccuracy,
    streak: longestStreak,
    lastPlayedTime,
    categoryAccuracy,
    history
  };
}

function getTeacherRosterRows() {
  const roster = dataManager.getTeacherRoster();
  return Object.entries(roster).map(([studentName, record]) =>
    computeStudentRow(record.studentName || studentName || "익명", record)
  );
}

function filterTeacherRows(rows) {
  let filtered = rows;
  if (teacherState.search.trim()) {
    const q = teacherState.search.trim().toLowerCase();
    filtered = filtered.filter((r) => r.studentName.toLowerCase().includes(q));
  }
  return filtered;
}

function sortTeacherRows(rows) {
  const { sortColumn, sortDir } = teacherState;
  const dirMultiplier = sortDir === "asc" ? 1 : -1;

  return rows.slice().sort((a, b) => {
    let aVal;
    let bVal;
    if (sortColumn === "name") {
      aVal = a.studentName;
      bVal = b.studentName;
      return aVal.localeCompare(bVal) * dirMultiplier;
    }
    if (sortColumn === "lastPlayed") {
      aVal = a.lastPlayedTime;
      bVal = b.lastPlayedTime;
    } else {
      aVal = a[sortColumn];
      bVal = b[sortColumn];
    }
    return (aVal - bVal) * dirMultiplier;
  });
}

function formatLastPlayed(timeMs) {
  if (!timeMs) return "-";
  const date = new Date(timeMs);
  return `${date.getFullYear()}.${date.getMonth() + 1}.${date.getDate()}`;
}

function categoryAccuracyOf(row, category) {
  if (category === "all") return null;
  const found = row.categoryAccuracy.find((c) => c.category === category);
  return found ? found.accuracy : null;
}

function updateSortHeaderUI() {
  el.teacherRosterTable.querySelectorAll("th[data-sort]").forEach((th) => {
    th.classList.toggle("sorted", th.dataset.sort === teacherState.sortColumn);
  });
}

function renderTeacherRoster() {
  const allRows = getTeacherRosterRows();

  if (allRows.length === 0) {
    el.teacherRosterTbody.innerHTML = "";
    el.teacherRosterEmpty.classList.remove("hidden");
    el.teacherStudentDetail.classList.add("hidden");
    return;
  }
  el.teacherRosterEmpty.classList.add("hidden");

  const rows = sortTeacherRows(filterTeacherRows(allRows));
  updateSortHeaderUI();

  el.teacherRosterTbody.innerHTML = "";
  rows.forEach((row) => {
    const tr = document.createElement("tr");
    tr.dataset.studentName = row.studentName;

    const categoryAccuracy = categoryAccuracyOf(row, teacherState.category);
    const accuracyText =
      teacherState.category !== "all" && categoryAccuracy !== null
        ? `${categoryAccuracy}% (${row.accuracy}%)`
        : `${row.accuracy}%`;

    const cells = [
      row.studentName,
      `${row.playCount}회`,
      `${row.score}점`,
      `${row.avgScore}점`,
      accuracyText,
      `${row.streak}회`,
      formatLastPlayed(row.lastPlayedTime)
    ];

    cells.forEach((text) => {
      const td = document.createElement("td");
      td.textContent = text;
      tr.appendChild(td);
    });

    tr.addEventListener("click", () => {
      teacherState.selectedStudent = row.studentName;
      renderTeacherDetail(row);
    });

    el.teacherRosterTbody.appendChild(tr);
  });

  if (teacherState.selectedStudent) {
    const selectedRow = rows.find((r) => r.studentName === teacherState.selectedStudent);
    if (selectedRow) {
      renderTeacherDetail(selectedRow);
    } else {
      el.teacherStudentDetail.classList.add("hidden");
    }
  }
}

function renderTeacherDetail(row) {
  el.teacherStudentDetail.classList.remove("hidden");
  el.teacherDetailName.textContent = row.studentName;

  el.teacherDetailCategoryStats.innerHTML = "";
  if (row.categoryAccuracy.length === 0) {
    const li = document.createElement("li");
    li.className = "leaderboard-empty";
    li.textContent = "카테고리 기록이 없습니다.";
    el.teacherDetailCategoryStats.appendChild(li);
  } else {
    row.categoryAccuracy.forEach((c) => {
      const li = document.createElement("li");
      li.textContent = `${c.category}: ${c.correct} / ${c.total} (${c.accuracy}%)`;
      el.teacherDetailCategoryStats.appendChild(li);
    });
  }

  renderTrendChartInto(el.teacherDetailTrend, dataManager.getScoreTrendFor(row.history, 10));
}

// ===== 결과 공유 =====

function buildShareText() {
  const modeLabel =
    state.mode === "category" ? state.category : state.mode === "speed" ? "스피드 퀴즈" : "전체 도전";
  const accuracy = Math.round((state.correctCount / state.questions.length) * 100);
  return [
    "🎯 퀴즈 게임 결과",
    `모드: ${modeLabel}`,
    `점수: ${state.totalScore}점 (${state.correctCount}/${state.questions.length})`,
    `정답률: ${accuracy}%`,
    `최고 연속 정답: ${state.longestStreak}회`
  ].join("\n");
}

function fallbackCopy(text) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  let success = false;
  try {
    success = document.execCommand("copy");
  } catch (e) {
    success = false;
  }
  document.body.removeChild(textarea);
  return success;
}

function showToast(message) {
  el.toast.textContent = message;
  el.toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.toast.classList.add("hidden"), 2500);
}

async function shareResult() {
  const text = buildShareText();
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      showToast("결과가 클립보드에 복사되었습니다.");
      return;
    } catch (e) {
      // 아래 폴백으로 이어진다.
    }
  }
  showToast(fallbackCopy(text) ? "결과가 클립보드에 복사되었습니다." : "복사에 실패했습니다.");
}

// ===== 이벤트 바인딩 =====

el.modeRadios.forEach((radio) => radio.addEventListener("change", updateCategoryFieldVisibility));
el.startBtn.addEventListener("click", initGame);
el.hintBtn.addEventListener("click", useHint);
el.pauseBtn.addEventListener("click", pauseGame);
el.resumeBtn.addEventListener("click", resumeGame);
el.nextBtn.addEventListener("click", nextQuestion);
el.restartBtn.addEventListener("click", () => {
  refreshBestScore();
  showScreen(el.startScreen);
});
el.shareBtn.addEventListener("click", shareResult);

el.themeToggleBtn.addEventListener("click", toggleTheme);
el.soundToggleBtn.addEventListener("click", toggleSound);

el.leaderboardNavBtn.addEventListener("click", openLeaderboard);
el.leaderboardBackBtn.addEventListener("click", () => {
  refreshBestScore();
  showScreen(el.startScreen);
});
el.tabBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    el.tabBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderLeaderboard(btn.dataset.period);
  });
});

el.dashboardNavBtn.addEventListener("click", () => {
  showScreen(el.dashboardScreen);
  renderDashboard();
});
el.exportJsonBtn.addEventListener("click", exportRecordAsJson);
el.exportClipboardBtn.addEventListener("click", exportRecordToClipboard);
el.dashboardBackBtn.addEventListener("click", () => {
  refreshBestScore();
  showScreen(el.startScreen);
});

el.teacherNavBtn.addEventListener("click", () => {
  if (!teacherState.unlocked) {
    const input = prompt(
      "선생님 모드 접근 코드를 입력하세요.\n(이 코드는 실제 인증이 아니라 학생의 실수 진입만 막기 위한 것입니다.)"
    );
    if (input !== TEACHER_PASSWORD) {
      if (input !== null) alert("접근 코드가 올바르지 않습니다.");
      return;
    }
    teacherState.unlocked = true;
  }
  showScreen(el.teacherScreen);
  renderTeacherRoster();
});
el.teacherImportFileInput.addEventListener("change", handleFileImport);
el.teacherImportPasteBtn.addEventListener("click", handlePasteImport);
el.teacherSearchInput.addEventListener("input", () => {
  teacherState.search = el.teacherSearchInput.value;
  renderTeacherRoster();
});
el.teacherCategoryFilter.addEventListener("change", () => {
  teacherState.category = el.teacherCategoryFilter.value;
  renderTeacherRoster();
});
el.teacherRosterTable.querySelectorAll("th[data-sort]").forEach((th) => {
  th.addEventListener("click", () => {
    const column = th.dataset.sort;
    if (teacherState.sortColumn === column) {
      teacherState.sortDir = teacherState.sortDir === "asc" ? "desc" : "asc";
    } else {
      teacherState.sortColumn = column;
      teacherState.sortDir = "desc";
    }
    renderTeacherRoster();
  });
});
el.teacherBackBtn.addEventListener("click", () => {
  refreshBestScore();
  showScreen(el.startScreen);
});

updateCategoryFieldVisibility();
applyTheme(localStorage.getItem("theme") === "light" ? "light" : "dark");
applySoundUI(soundEnabled);
refreshBestScore();
if (localStorage.getItem("studentName")) {
  el.studentNameInput.value = localStorage.getItem("studentName");
}
