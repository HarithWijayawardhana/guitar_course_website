/**
 * Progress store (guest progress in localStorage; signed-in progress syncs to Supabase via cloudSync.js).
 *
 * All learner state lives in ONE serialisable object (see `emptyState`), read and
 * written through a small storage adapter. Today the adapter is localStorage; to move
 * to a backend later, write an adapter with the same `load()` / `save(state)` shape
 * (for example one that PUTs the state to `/api/progress`) and pass it to `setAdapter`.
 * Components never touch storage directly: they use `useProgress()` and the actions below.
 */
import { useSyncExternalStore } from 'react'
import { stages, TOTAL_STAGES } from './content'

const STORAGE_KEY = 'fretpath:progress:v1'

/** Spaced-repetition intervals in days (Leitner boxes). */
export const REVIEW_INTERVALS = [1, 3, 7, 14, 30, 60, 120]

export const emptyState = () => ({
  version: 1,
  updatedAt: null,
  /** Result of the placement questionnaire, or null if never taken. */
  placement: null, // { startStage, knownStages, reviewStages, answers, profile, takenAt }
  /** Per-stage progress, keyed by stage number. */
  stages: {}, // { [n]: { completed, completedAt, quizPassed, quizScore, watched: {id:true}, positions: {id:sec}, unlocked } }
  /** Practice sessions: one entry per timer stop or manual log. */
  practice: [], // [{ date: 'YYYY-MM-DD', minutes, stage, at }]
  /** Spaced-repetition schedule, keyed by stage number. */
  reviews: {}, // { [n]: { box, due: 'YYYY-MM-DD', last } }
  /** Badges the learner has already been told about (so toasts fire once). */
  badgesSeen: {}, // { [id]: ISO date }
  settings: { dailyGoal: 20 },
})

/** Fill in any fields a stored or downloaded state is missing. */
export function normalizeState(parsed) {
  const base = emptyState()
  if (!parsed || typeof parsed !== 'object') return base
  return { ...base, ...parsed, settings: { ...base.settings, ...parsed.settings } }
}

/** Guests' progress lives under STORAGE_KEY; signed-in accounts use their own cache key (see cloudSync.js). */
export function createLocalStorageAdapter(key = STORAGE_KEY) {
  return {
    key,
    load() {
      try {
        const raw = localStorage.getItem(key)
        return raw ? normalizeState(JSON.parse(raw)) : emptyState()
      } catch {
        return emptyState()
      }
    },
    save(state) {
      try {
        localStorage.setItem(key, JSON.stringify(state))
      } catch {
        /* storage full or disabled: progress just won't persist */
      }
    },
  }
}
export const localStorageAdapter = createLocalStorageAdapter()

const hasProgress = (g) => !!(g.placement || Object.keys(g.stages).length || g.practice.length)

/**
 * The progress this browser holds for someone about to create an account: the history of
 * an older browser-only account with the same username (accounts before the database
 * existed were stored under `fretpath:progress:v1:user:<name>`), or else the guest progress.
 */
export function guestState(username) {
  if (username) {
    const legacy = createLocalStorageAdapter(`${STORAGE_KEY}:user:${username.trim().toLowerCase()}`).load()
    if (hasProgress(legacy)) return legacy
  }
  return localStorageAdapter.load()
}

/** Whether this browser holds progress to bring into a new account (see guestState). */
export const guestHasProgress = (username) => hasProgress(guestState(username))

let adapter = localStorageAdapter
export const getAdapter = () => adapter

/**
 * Replace the whole state with a newer copy (for example one downloaded from the server).
 * It is cached locally but not sent back, since it came from there.
 */
export function replaceState(next) {
  state = normalizeState(next)
  ;(adapter.saveLocal ?? adapter.save)(state)
  emit()
}
let state = typeof window !== 'undefined' ? adapter.load() : emptyState()
const listeners = new Set()

export function setAdapter(next) {
  adapter = next
  state = adapter.load()
  emit()
}

function emit() {
  listeners.forEach((l) => l())
}

function update(mutator) {
  const draft = structuredClone(state)
  mutator(draft)
  draft.updatedAt = new Date().toISOString()
  state = draft
  adapter.save(state)
  emit()
}

const stageDraft = (draft, n) => (draft.stages[n] ??= { watched: {}, positions: {} })

/* ---------- dates ---------- */

export const dayKey = (d = new Date()) => {
  const x = new Date(d)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
}
export const addDays = (key, days) => {
  const [y, m, d] = key.split('-').map(Number)
  return dayKey(new Date(y, m - 1, d + days))
}

/* ---------- actions ---------- */

export const actions = {
  setPlacement(result) {
    update((d) => {
      d.placement = { ...result, takenAt: new Date().toISOString() }
      // Suggested review stages enter the spaced-repetition queue, due today.
      for (const n of result.reviewStages ?? []) {
        d.reviews[n] ??= { box: 0, due: dayKey() }
      }
    })
  },
  clearPlacement() {
    update((d) => {
      d.placement = null
    })
  },
  markVideoWatched(n, videoId) {
    update((d) => {
      stageDraft(d, n).watched[videoId] = true
    })
  },
  savePosition(n, videoId, seconds) {
    // Position saves are frequent; write without notifying React to avoid re-renders.
    const s = (state.stages[n] ??= { watched: {}, positions: {} })
    s.positions = { ...s.positions, [videoId]: Math.floor(seconds) }
    adapter.save(state)
  },
  passQuiz(n, score) {
    update((d) => {
      const s = stageDraft(d, n)
      s.quizPassed = true
      s.quizScore = Math.max(score, s.quizScore ?? 0)
    })
  },
  setComplete(n, completed = true) {
    update((d) => {
      const s = stageDraft(d, n)
      s.completed = completed
      s.completedAt = completed ? new Date().toISOString() : null
      if (completed) d.reviews[n] ??= { box: 0, due: addDays(dayKey(), REVIEW_INTERVALS[0]) }
      else delete d.reviews[n]
    })
  },
  unlock(n) {
    update((d) => {
      stageDraft(d, n).unlocked = true
    })
  },
  /** Spaced repetition: `ok` moves the skill to the next box, a miss sends it back to box 0. */
  reviewResult(n, ok) {
    update((d) => {
      const r = (d.reviews[n] ??= { box: 0, due: dayKey() })
      r.box = ok ? Math.min(r.box + 1, REVIEW_INTERVALS.length - 1) : 0
      r.due = addDays(dayKey(), REVIEW_INTERVALS[ok ? r.box : 0])
      r.last = dayKey()
    })
  },
  logPractice(minutes, stage = null) {
    if (!(minutes > 0)) return
    update((d) => {
      d.practice.push({ date: dayKey(), minutes: Math.round(minutes * 10) / 10, stage, at: new Date().toISOString() })
    })
  },
  setDailyGoal(minutes) {
    update((d) => {
      d.settings.dailyGoal = minutes
    })
  },
  markBadgesSeen(ids) {
    update((d) => {
      for (const id of ids) d.badgesSeen[id] ??= new Date().toISOString()
    })
  },
  reset() {
    update((d) => {
      Object.assign(d, emptyState())
    })
  },
}

/* ---------- selectors ---------- */

export function getStageProgress(s, n) {
  return s.stages[n] ?? { watched: {}, positions: {} }
}

export function isKnown(s, n) {
  return !!s.placement?.knownStages?.includes(n)
}

/**
 * A stage is open if: it's stage 1, it's at or before the placement start, the previous
 * stage's quiz is passed or it's completed (or known), or it was force-unlocked.
 */
export function isUnlocked(s, n) {
  if (n === 1) return true
  if (s.placement && n <= s.placement.startStage) return true
  const prev = getStageProgress(s, n - 1)
  return !!(prev.quizPassed || prev.completed || isKnown(s, n - 1) || getStageProgress(s, n).unlocked)
}

export function stageStatus(s, n) {
  const p = getStageProgress(s, n)
  if (p.completed) return 'completed'
  if (isKnown(s, n)) return 'known'
  if (n === currentStage(s)) return 'current'
  return isUnlocked(s, n) ? 'open' : 'locked'
}

/** The first stage that is neither completed nor known (from the placement start onward). */
export function currentStage(s) {
  const from = s.placement?.startStage ?? 1
  for (let n = from; n <= TOTAL_STAGES; n++) {
    if (!getStageProgress(s, n).completed) return n
  }
  for (let n = 1; n < from; n++) {
    if (!getStageProgress(s, n).completed && !isKnown(s, n)) return n
  }
  return TOTAL_STAGES
}

/** Share of the course done: completed stages plus stages marked known by placement. */
export function overallProgress(s) {
  let done = 0
  for (const st of stages) {
    if (getStageProgress(s, st.stage).completed || isKnown(s, st.stage)) done++
  }
  return { done, total: TOTAL_STAGES, percent: Math.round((done / TOTAL_STAGES) * 100) }
}

/** Per-stage progress (0-1): main video watched, quiz passed, marked complete. */
export function stageCompletion(s, stage) {
  const p = getStageProgress(s, stage.stage)
  if (p.completed) return 1
  const mainId = stage.videos?.find((v) => v.main)?.youtubeId ?? stage.videos?.[0]?.youtubeId
  const parts = [mainId ? !!p.watched?.[mainId] : false, !!p.quizPassed, !!p.completed]
  return parts.filter(Boolean).length / parts.length
}

export const completedCount = (s) => Object.values(s.stages).filter((p) => p.completed).length
export const doneOrKnown = (s, n) => !!getStageProgress(s, n).completed || isKnown(s, n)

/* practice */

export function minutesByDay(s) {
  const map = {}
  for (const p of s.practice) map[p.date] = (map[p.date] ?? 0) + p.minutes
  return map
}
export const totalMinutes = (s) => s.practice.reduce((a, p) => a + p.minutes, 0)
export const minutesToday = (s) => minutesByDay(s)[dayKey()] ?? 0

/** Consecutive practice days ending today (or yesterday, so the streak survives until tonight). */
export function streak(s) {
  const days = minutesByDay(s)
  let key = dayKey()
  if (!days[key]) key = addDays(key, -1)
  let n = 0
  while (days[key]) {
    n++
    key = addDays(key, -1)
  }
  return n
}
export function bestStreak(s) {
  const keys = Object.keys(minutesByDay(s)).sort()
  let best = 0
  let run = 0
  let prev = null
  for (const k of keys) {
    run = prev && addDays(prev, 1) === k ? run + 1 : 1
    best = Math.max(best, run)
    prev = k
  }
  return best
}

/* reviews */

export function dueReviews(s) {
  const today = dayKey()
  return Object.entries(s.reviews)
    .filter(([, r]) => r.due <= today)
    .map(([n, r]) => ({ stage: Number(n), ...r }))
    .sort((a, b) => a.due.localeCompare(b.due) || a.stage - b.stage)
}
export function upcomingReviews(s, limit = 5) {
  const today = dayKey()
  return Object.entries(s.reviews)
    .filter(([, r]) => r.due > today)
    .map(([n, r]) => ({ stage: Number(n), ...r }))
    .sort((a, b) => a.due.localeCompare(b.due))
    .slice(0, limit)
}

/* ---------- React hook ---------- */

const subscribe = (l) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
const getSnapshot = () => state

export function useProgress() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
export const getState = () => state

// Keep tabs in sync.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === (adapter.key ?? STORAGE_KEY)) {
      state = adapter.load()
      emit()
    }
  })
}
