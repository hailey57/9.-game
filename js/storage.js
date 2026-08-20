// 3단계: 로컬 스토리지 기반 기록/순위/통계 관리

const HISTORY_KEY = "gameHistory";
const TEACHER_ROSTER_KEY = "teacherRoster";
const DAY_MS = 24 * 60 * 60 * 1000;

class LocalDataManager {
  saveGameResult(result) {
    try {
      const history = this.getGameHistory();
      history.push({ ...result, timestamp: new Date().toISOString() });
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (e) {
      // 저장 공간 부족 등은 게임 진행에 영향을 주지 않도록 무시한다.
    }
  }

  getGameHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  getBestScore() {
    return this.getBestScoreFor(this.getGameHistory());
  }

  getPlayCount() {
    return this.getGameHistory().length;
  }

  getLeaderboard(period) {
    const history = this.getGameHistory();
    const now = Date.now();
    const filtered = history.filter((h) => {
      const t = new Date(h.timestamp).getTime();
      if (period === "daily") return now - t <= DAY_MS && this.isSameDay(t, now);
      if (period === "weekly") return now - t <= 7 * DAY_MS;
      return true;
    });
    return filtered
      .slice()
      .sort((a, b) => b.totalScore - a.totalScore)
      .slice(0, 10);
  }

  isSameDay(t1, t2) {
    const d1 = new Date(t1);
    const d2 = new Date(t2);
    return (
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate()
    );
  }

  getCategoryAccuracyFor(history) {
    const totals = {};
    history.forEach((h) => {
      const stats = h.categoryStats || {};
      Object.entries(stats).forEach(([category, stat]) => {
        if (!totals[category]) totals[category] = { correct: 0, total: 0 };
        totals[category].correct += stat.correct;
        totals[category].total += stat.total;
      });
    });
    return Object.entries(totals).map(([category, stat]) => ({
      category,
      correct: stat.correct,
      total: stat.total,
      accuracy: stat.total ? Math.round((stat.correct / stat.total) * 100) : 0
    }));
  }

  getCategoryAccuracy() {
    return this.getCategoryAccuracyFor(this.getGameHistory());
  }

  getOverallAccuracyFor(history) {
    const categories = this.getCategoryAccuracyFor(history);
    const correct = categories.reduce((sum, c) => sum + c.correct, 0);
    const total = categories.reduce((sum, c) => sum + c.total, 0);
    return total ? Math.round((correct / total) * 100) : 0;
  }

  getOverallAccuracy() {
    return this.getOverallAccuracyFor(this.getGameHistory());
  }

  getBestScoreFor(history) {
    if (history.length === 0) return 0;
    return Math.max(...history.map((h) => h.totalScore));
  }

  getLongestStreakFor(history) {
    if (history.length === 0) return 0;
    return Math.max(...history.map((h) => h.longestStreak || 0));
  }

  getLongestStreak() {
    return this.getLongestStreakFor(this.getGameHistory());
  }

  getScoreTrendFor(history, limit = 10) {
    return history.slice(-limit).map((h) => ({
      timestamp: h.timestamp,
      totalScore: h.totalScore
    }));
  }

  getScoreTrend(limit = 10) {
    return this.getScoreTrendFor(this.getGameHistory(), limit);
  }

  exportStudentRecord() {
    return {
      studentName: localStorage.getItem("studentName") || "익명",
      exportedAt: new Date().toISOString(),
      history: this.getGameHistory()
    };
  }

  getTeacherRoster() {
    try {
      const raw = localStorage.getItem(TEACHER_ROSTER_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  validateStudentRecord(record) {
    if (!record || typeof record !== "object") {
      throw new Error("가져온 데이터 형식이 올바르지 않습니다.");
    }
    if (typeof record.studentName !== "string" || record.studentName.trim() === "") {
      throw new Error("studentName이 없거나 비어 있습니다.");
    }
    if (!Array.isArray(record.history)) {
      throw new Error("history가 배열이 아닙니다.");
    }
    record.history.forEach((entry, index) => {
      if (!entry || typeof entry !== "object") {
        throw new Error(`history[${index}] 항목이 올바르지 않습니다.`);
      }
      if (typeof entry.totalScore !== "number") {
        throw new Error(`history[${index}]에 숫자형 totalScore가 없습니다.`);
      }
      if (!entry.categoryStats || typeof entry.categoryStats !== "object") {
        throw new Error(`history[${index}]에 categoryStats 객체가 없습니다.`);
      }
    });
  }

  importStudentRecord(record) {
    this.validateStudentRecord(record);

    const roster = this.getTeacherRoster();
    const studentName = record.studentName.trim();
    const existing = roster[studentName];

    if (existing) {
      const merged = existing.history.concat(record.history);
      const seen = new Set();
      const deduped = [];
      merged.forEach((entry) => {
        const key = entry.timestamp;
        if (key !== undefined && seen.has(key)) return;
        if (key !== undefined) seen.add(key);
        deduped.push(entry);
      });
      roster[studentName] = {
        studentName,
        exportedAt: record.exportedAt,
        history: deduped
      };
    } else {
      roster[studentName] = {
        studentName,
        exportedAt: record.exportedAt,
        history: record.history
      };
    }

    localStorage.setItem(TEACHER_ROSTER_KEY, JSON.stringify(roster));
  }
}
