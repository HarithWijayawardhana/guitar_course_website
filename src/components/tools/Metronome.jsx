import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Minus, Plus, Play, Pause, Hand } from 'lucide-react'
import { getAudioContext, scheduleClick } from '../../lib/audio'

const MIN = 30
const MAX = 240
const clamp = (v) => Math.max(MIN, Math.min(MAX, Math.round(v)))
const tempoName = (b) => (b < 60 ? 'Largo' : b < 76 ? 'Adagio' : b < 108 ? 'Andante' : b < 120 ? 'Moderato' : b < 156 ? 'Allegro' : b < 176 ? 'Vivace' : 'Presto')

/**
 * Web Audio metronome. Clicks are scheduled ahead on the audio clock (the "two clocks" pattern),
 * so timing stays exact even if the page is busy. The pendulum is driven from the same clock.
 */
export default function Metronome({ initialBpm = 80, nonce = 0 }) {
  const [bpm, setBpm] = useState(initialBpm)
  const [beats, setBeats] = useState(4)
  const [running, setRunning] = useState(false)
  const [beat, setBeat] = useState(-1)
  const [trainer, setTrainer] = useState(false)
  const pendulum = useRef(null)
  const engine = useRef({ next: 0, count: 0, t0: 0, timer: null, raf: null, queue: [] })
  const bpmRef = useRef(bpm)
  const beatsRef = useRef(beats)
  const trainerRef = useRef(trainer)
  const taps = useRef([])
  bpmRef.current = bpm
  beatsRef.current = beats
  trainerRef.current = trainer

  // Opening the metronome from an exercise sets its tempo.
  useEffect(() => {
    if (nonce) setBpm(clamp(initialBpm))
  }, [nonce, initialBpm])

  useEffect(() => {
    if (!running) return
    const ac = getAudioContext()
    if (!ac) return
    const e = engine.current
    e.next = ac.currentTime + 0.08
    e.count = 0
    e.queue = []
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const scheduler = () => {
      while (e.next < ac.currentTime + 0.12) {
        const accent = e.count % beatsRef.current === 0
        scheduleClick(ac, e.next, accent)
        e.queue.push({ time: e.next, n: e.count })
        e.next += 60 / bpmRef.current
        e.count++
        // Speed trainer: +5 BPM every 8 bars.
        if (trainerRef.current && e.count % (beatsRef.current * 8) === 0) setBpm((b) => clamp(b + 5))
      }
    }
    e.timer = setInterval(scheduler, 25)
    scheduler()

    const draw = () => {
      const now = ac.currentTime
      while (e.queue.length && e.queue[0].time <= now) {
        const q = e.queue.shift()
        setBeat(q.n % beatsRef.current)
        e.last = q
      }
      if (pendulum.current && e.last && !reduce) {
        const interval = 60 / bpmRef.current
        const phase = (now - e.last.time) / interval
        // At each click the pendulum is at an extreme; it alternates sides every beat.
        const side = e.last.n % 2 === 0 ? 1 : -1
        const angle = 28 * side * Math.cos(Math.PI * Math.min(phase, 1))
        pendulum.current.style.transform = `rotate(${angle}deg)`
      }
      e.raf = requestAnimationFrame(draw)
    }
    e.raf = requestAnimationFrame(draw)
    return () => {
      clearInterval(e.timer)
      cancelAnimationFrame(e.raf)
      setBeat(-1)
      if (pendulum.current) pendulum.current.style.transform = 'rotate(0deg)'
    }
  }, [running])

  const tap = () => {
    const now = performance.now()
    taps.current = [...taps.current.filter((t) => now - t < 2500), now]
    if (taps.current.length >= 2) {
      const d = taps.current.slice(1).map((t, i) => t - taps.current[i])
      setBpm(clamp(60000 / (d.reduce((a, b) => a + b) / d.length)))
    }
  }

  useEffect(() => {
    const onKey = (ev) => {
      if (ev.target.closest('input, textarea, select, button')) return
      if (ev.code === 'Space') {
        ev.preventDefault()
        setRunning((r) => !r)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="flex flex-col items-center gap-5">
      {/* pendulum */}
      <div className="relative h-52 w-48" aria-hidden="true">
        <svg viewBox="0 0 200 220" className="absolute inset-0 h-full w-full">
          <defs>
            <linearGradient id="metroBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8A5530" />
              <stop offset="1" stopColor="#4a2d1a" />
            </linearGradient>
          </defs>
          <path d="M70 10h60l38 200H32Z" fill="url(#metroBody)" stroke="#a0673a" strokeWidth="2" />
          <path d="M84 30h32l20 150H64Z" fill="#1b130d" opacity=".75" />
          {Array.from({ length: 9 }, (_, i) => (
            <line key={i} x1={88 + i * 3} x2={88 + i * 3} y1={50} y2={56} stroke="#e8c36a" opacity=".4" />
          ))}
        </svg>
        <div ref={pendulum} className="absolute left-1/2 top-[38px] h-[150px] w-1 -translate-x-1/2 will-change-transform" style={{ transformOrigin: '50% 140px' }}>
          <div className="absolute inset-x-0 top-0 h-[140px] rounded-full bg-gradient-to-b from-cream to-sand" />
          <div className="absolute left-1/2 top-[22px] h-6 w-5 -translate-x-1/2 rounded-sm bg-gradient-to-b from-amber-glow to-amber-deep shadow-[0_0_14px_rgba(240,166,58,.6)]" />
        </div>
      </div>

      {/* beat lights */}
      <div className="flex gap-2.5" aria-hidden="true">
        {Array.from({ length: beats }, (_, i) => (
          <motion.span
            key={i}
            className={`h-3.5 w-3.5 rounded-full ${i === 0 ? 'bg-amber-glow' : 'bg-amber-deep'}`}
            animate={{ opacity: beat === i ? 1 : 0.18, scale: beat === i ? 1.35 : 1 }}
            transition={{ duration: 0.08 }}
          />
        ))}
      </div>

      <div className="text-center">
        <div className="font-display text-6xl font-extrabold tabular-nums text-cream" aria-live="polite">{bpm}</div>
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">BPM · {tempoName(bpm)}</div>
      </div>

      <div className="flex w-full items-center gap-3">
        <button type="button" className="tool-btn" onClick={() => setBpm((b) => clamp(b - 1))} aria-label="Slower by 1 BPM"><Minus size={18} /></button>
        <input type="range" min={MIN} max={MAX} value={bpm} onChange={(e) => setBpm(clamp(e.target.value))} className="range flex-1" aria-label="Tempo in BPM" />
        <button type="button" className="tool-btn" onClick={() => setBpm((b) => clamp(b + 1))} aria-label="Faster by 1 BPM"><Plus size={18} /></button>
      </div>

      <div className="flex w-full flex-wrap items-center justify-center gap-2">
        {[2, 3, 4, 6].map((n) => (
          <button key={n} type="button" onClick={() => setBeats(n)} aria-pressed={beats === n}
            className={`rounded-full px-3 py-1.5 text-sm font-semibold transition ${beats === n ? 'bg-amber-brand text-ink-950' : 'bg-white/[0.06] text-sand hover:bg-white/10'}`}>
            {n}/4
          </button>
        ))}
        <button type="button" onClick={tap} className="rounded-full bg-white/[0.06] px-3 py-1.5 text-sm font-semibold text-sand transition hover:bg-white/10">
          <Hand size={14} className="mr-1 inline" aria-hidden="true" />Tap
        </button>
        <label className="flex cursor-pointer items-center gap-2 rounded-full bg-white/[0.06] px-3 py-1.5 text-sm font-semibold text-sand">
          <input type="checkbox" checked={trainer} onChange={(e) => setTrainer(e.target.checked)} className="accent-amber-brand" />
          Speed trainer
        </label>
      </div>
      {trainer && <p className="-mt-2 text-center text-xs text-muted">Adds 5 BPM every 8 bars. Back off when you get sloppy.</p>}

      <button type="button" onClick={() => setRunning((r) => !r)} className="btn-primary w-full justify-center py-3.5 text-base">
        {running ? <Pause size={18} /> : <Play size={18} />}
        {running ? 'Stop' : 'Start'} <span className="ml-1 hidden text-xs opacity-60 sm:inline">(space)</span>
      </button>
    </div>
  )
}
