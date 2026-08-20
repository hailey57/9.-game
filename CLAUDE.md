# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

A Korean-language ("퀴즈 게임" / Quiz Game) trivia web app built in plain HTML/CSS/JS — no framework, no build step, no package.json. Open `index.html` directly in a browser (or serve the directory statically) to run it; there is no dev server or bundler.

## Architecture

- `index.html` — five screens (`#start-screen`, `#quiz-screen`, `#result-screen`, `#leaderboard-screen`, `#dashboard-screen`) all live in the DOM at once; `.hidden` is toggled to switch between them (see `showScreen()` in `js/game.js`). A `.top-bar` outside the screens holds the theme/sound toggle buttons so they persist across screens; a single `#toast` element is shared for transient messages (e.g. share-to-clipboard confirmation).
- `js/data.js` — defines the global `quizData` array (80 questions across 4 categories: 한국사/과학/세계지리/문학, 20 each). Each question object: `{ id, category, difficulty, question, options, correctAnswer, explanation }`, where `correctAnswer` is the index into `options`. IDs are sequential 1–80, grouped by category in fixed blocks.
- `js/score.js` — `ScoreManager` class: per-answer score calculation (base + time bonus + no-hint bonus + consecutive-answer bonus).
- `js/storage.js` — `LocalDataManager` class wrapping `localStorage` (key `gameHistory`): saves each completed game's result and derives best score, play count, leaderboard entries (`daily`/`weekly`/`allTime`, top 10 by score), per-category accuracy, longest streak, and recent score trend.
- `js/game.js` — all game logic, driven by a single module-level `state` object (`mode`, `category`, `difficulty`, `questions`, `currentIndex`, score/streak/hint/timer fields) and an `el` object caching DOM references by id. Flow: `initGame()` → `loadQuestion()` → `handleAnswer()` → `showFeedback()` → `nextQuestion()` (loops back to `loadQuestion()`) → `endGame()` (which also persists the result via `dataManager.saveGameResult()`). Also owns theme/sound toggle state (persisted to `localStorage` under `theme`/`soundEnabled`), the leaderboard/dashboard render functions, and the clipboard-based share feature (`navigator.clipboard` with a `document.execCommand('copy')` fallback for non-secure contexts like `file://`).
- `css/style.css` — CSS custom properties on `:root` define the (default, dark) color palette; `[data-theme="light"]` overrides them for light mode. Includes screen-transition/answer-feedback animations, a `max-width: 480px` responsive breakpoint, and `:focus-visible` styling for keyboard accessibility.
- Scripts are loaded in order in `index.html` (`data.js` → `storage.js` → `score.js` → `game.js`) and rely on plain global scope — no modules/imports.

## Planned build stages (`pros/*.md`)

The `pros/` folder holds the design docs driving this project's incremental build-out — check these before assuming a feature is missing or out of scope. Stages 1–3 are all implemented in the current codebase:

- `1. pro.md` — Stage 1: core quiz loop, hardcoded question data set, basic 3-screen UI.
- `2. pro.md` — Stage 2: scoring system (`ScoreManager`, time/streak/hint bonuses), game modes (`full`/`category`/`speed`), hints, pause, per-question timer, detailed per-category result breakdown.
- `3. pro.md` — Stage 3: `localStorage`-backed history/leaderboard (`js/storage.js`), stats/progress dashboard, dark/light theme toggle, responsive/accessibility polish, expanded question pool (80 questions, 20/category), difficulty filter, optional Web Audio sound effects, share-to-clipboard.
- `4. pro.md` — Cross-validation guidelines for writing quiz questions: every question must have exactly one defensible correct answer — superlatives ("largest", "first") need an explicit measurement basis, and time-sensitive facts need a stated as-of date. Apply these rules whenever adding or editing entries in `js/data.js`.

## Working conventions

- All user-facing strings (questions, UI labels, buttons) are in Korean; keep new content consistent with this.
- Question IDs in `js/data.js` are sequential across the whole file (1–80) grouped by category in fixed blocks — preserve this numbering/grouping when adding questions.
- There is no test suite, linter, or build/CI configuration in this repo — verify changes by opening `index.html` in a browser.
