/**
 * Global practice timer. Survives page changes (module state) and reloads (sessionStorage).
 * Stopping logs the session to the progress store.
 */
import { useSyncExternalStore } from 'react'
import { actions } from './progress'

const KEY = 'fretpath:timer'
let state = load()
const ls = new Set()
function load() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY)) ?? { running: false, startedAt: null, carried: 0, stage: null }
  } catch {
    return { running: false, startedAt: null, carried: 0, stage: null }
  }
}
function set(patch) {
  state = { ...state, ...patch }
  try { sessionStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ }
  ls.forEach((l) => l())
}
export const elapsedMs = (s = state) => s.carried + (s.running ? Date.now() - s.startedAt : 0)
export const timer = {
  start: (stage = null) => set({ running: true, startedAt: Date.now(), stage: stage ?? state.stage }),
  pause: () => set({ running: false, carried: elapsedMs(), startedAt: null }),
  /** Stop and log. Returns the minutes logged. */
  stop: () => {
    const minutes = elapsedMs() / 60000
    set({ running: false, startedAt: null, carried: 0 })
    if (minutes >= 0.5) actions.logPractice(minutes, state.stage)
    return minutes
  },
  setStage: (stage) => set({ stage }),
}
export const useTimer = () =>
  useSyncExternalStore((l) => (ls.add(l), () => ls.delete(l)), () => state, () => state)
export const fmt = (ms) => {
  const t = Math.floor(ms / 1000)
  const h = Math.floor(t / 3600)
  const m = Math.floor((t % 3600) / 60)
  const s = t % 60
  return (h ? `${h}:${String(m).padStart(2, '0')}` : String(m)) + ':' + String(s).padStart(2, '0')
}
