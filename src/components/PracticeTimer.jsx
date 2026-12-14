import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Play, Pause, Square, Timer } from 'lucide-react'
import { timer, useTimer, elapsedMs, fmt } from '../lib/timer'
import { useProgress, minutesToday } from '../lib/progress'

/** Practice timer. `compact` is the nav pill; the full version shows today's goal ring. */
export default function PracticeTimer({ compact = false, stage = null }) {
  const t = useTimer()
  const s = useProgress()
  const [, force] = useState(0)
  useEffect(() => {
    if (!t.running) return
    const id = setInterval(() => force((n) => n + 1), 1000)
    return () => clearInterval(id)
  }, [t.running])
  const ms = elapsedMs(t)
  const active = t.running || ms > 0

  if (compact) {
    if (!active) return null
    return (
      <span className="hidden items-center gap-1 rounded-full bg-amber-brand/12 py-1 pl-3 pr-1 text-sm font-semibold tabular-nums text-amber-glow sm:flex">
        <Timer size={14} aria-hidden="true" />
        <span aria-label="Practice time">{fmt(ms)}</span>
        <button className="rounded-full p-1 hover:bg-white/10" onClick={() => (t.running ? timer.pause() : timer.start())} aria-label={t.running ? 'Pause practice timer' : 'Resume practice timer'}>
          {t.running ? <Pause size={13} /> : <Play size={13} />}
        </button>
      </span>
    )
  }

  const goal = s.settings.dailyGoal
  const today = minutesToday(s) + ms / 60000
  const pct = Math.min(1, today / goal)
  const R = 54
  const C = 2 * Math.PI * R
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
      <div className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90" aria-hidden="true">
          <circle cx="64" cy="64" r={R} fill="none" stroke="rgba(255,255,255,.07)" strokeWidth="10" />
          <motion.circle cx="64" cy="64" r={R} fill="none" stroke="url(#ringGrad)" strokeWidth="10" strokeLinecap="round"
            strokeDasharray={C} initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - pct) }} transition={{ duration: 0.8 }} />
          <defs>
            <linearGradient id="ringGrad"><stop offset="0" stopColor="#C9772A" /><stop offset="1" stopColor="#FFD27A" /></linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-2xl font-extrabold tabular-nums text-cream">{fmt(ms)}</span>
          <span className="text-[11px] text-muted">{Math.floor(today)} / {goal} min today</span>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          {t.running ? (
            <button className="btn-primary" onClick={timer.pause}><Pause size={16} />Pause</button>
          ) : (
            <button className="btn-primary" onClick={() => timer.start(stage)}><Play size={16} />{ms > 0 ? 'Resume' : 'Start practising'}</button>
          )}
          {active && <button className="btn-ghost" onClick={timer.stop}><Square size={14} />Stop & log</button>}
        </div>
        <p className="max-w-xs text-xs text-muted">The timer keeps running while you move between pages. Stop it to add the session to your practice log.</p>
      </div>
    </div>
  )
}
