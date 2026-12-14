/** Tiny global store for the tools drawer (metronome / tuner), so any page can open it. */
import { useSyncExternalStore } from 'react'

let state = { open: false, tab: 'metronome', bpm: 80, nonce: 0 }
const ls = new Set()
const set = (patch) => {
  state = { ...state, ...patch }
  ls.forEach((l) => l())
}
export const tools = {
  openMetronome: (bpm) => set({ open: true, tab: 'metronome', ...(bpm ? { bpm, nonce: state.nonce + 1 } : {}) }),
  openTuner: () => set({ open: true, tab: 'tuner' }),
  setTab: (tab) => set({ tab }),
  close: () => set({ open: false }),
}
export const useTools = () =>
  useSyncExternalStore((l) => (ls.add(l), () => ls.delete(l)), () => state, () => state)
