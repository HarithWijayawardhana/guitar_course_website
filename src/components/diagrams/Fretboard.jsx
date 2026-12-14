import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import { playNote, OPEN_STRINGS_MIDI } from '../../lib/audio'

const MARKERS = [3, 5, 7, 9, 15, 17, 19, 21]
const DOUBLE = [12, 24]

/**
 * Horizontal fretboard (high e on top, like tab). Notes: [{ s: 1-6, f: fret, l: label, root }].
 * Dots fade in along the neck; click a dot to hear the note.
 */
export default function Fretboard({ title, startFret = 1, fretCount = 5, notes = [], animate = true, active = null }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const show = !animate || inView
  const hasOpen = notes.some((n) => n.f === 0)
  const first = Math.max(1, startFret)
  const nutVisible = first === 1
  const fretW = 64
  const left = hasOpen ? 50 : nutVisible ? 34 : 18
  const top = 20
  const gap = 22
  const W = left + fretCount * fretW + 14
  const H = top + gap * 5 + 30
  const sy = (s) => top + (s - 1) * gap // string 1 at top
  const fx = (f) => (f === 0 ? left - 16 : left + (f - first + 0.5) * fretW)
  const ordered = [...notes].sort((a, b) => a.f - b.f || b.s - a.s)

  return (
    <figure ref={ref} className="w-full">
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="min-w-[320px] w-full" style={{ maxWidth: W * 1.4 }} role="img"
          aria-label={`${title ?? 'Fretboard diagram'}: ${notes.length} notes from fret ${first} to ${first + fretCount - 1}`}>
          <defs>
            <linearGradient id="fbWood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3b2617" />
              <stop offset="1" stopColor="#24170e" />
            </linearGradient>
          </defs>
          <rect x={left} y={top - 8} width={fretCount * fretW} height={gap * 5 + 16} rx="4" fill="url(#fbWood)" />
          {Array.from({ length: fretCount }, (_, k) => {
            const fret = first + k
            const cx = left + (k + 0.5) * fretW
            return (
              <g key={k}>
                {MARKERS.includes(fret % 24 || 24) && <circle cx={cx} cy={top + gap * 2.5} r="4" fill="#5a4535" />}
                {DOUBLE.includes(fret) && (
                  <>
                    <circle cx={cx} cy={top + gap * 1.5} r="4" fill="#5a4535" />
                    <circle cx={cx} cy={top + gap * 3.5} r="4" fill="#5a4535" />
                  </>
                )}
                <text x={cx} y={H - 4} textAnchor="middle" fontSize="11" fill="#A8957F" fontWeight="600">{fret}</text>
              </g>
            )
          })}
          {Array.from({ length: fretCount + 1 }, (_, k) => (
            <line key={k} x1={left + k * fretW} x2={left + k * fretW} y1={top - 8} y2={top + gap * 5 + 8}
              stroke={k === 0 && nutVisible ? '#F6EAD6' : '#8d7b68'} strokeWidth={k === 0 && nutVisible ? 5 : 2} />
          ))}
          {Array.from({ length: 6 }, (_, i) => (
            <line key={i} x1={hasOpen ? left - 24 : left} x2={left + fretCount * fretW} y1={sy(i + 1)} y2={sy(i + 1)}
              stroke="#CDB99F" strokeWidth={0.8 + i * 0.28} opacity=".85" />
          ))}
          {['e', 'B', 'G', 'D', 'A', 'E'].map((n, i) => (
            <text key={n + i} x={6} y={sy(i + 1) + 4} fontSize="10" fill="#7d6b5a" fontFamily="ui-monospace, monospace">{n}</text>
          ))}
          {ordered.map((n, k) => (
            <motion.g
              key={`${n.s}-${n.f}-${k}`}
              initial={{ opacity: 0, scale: 0.3 }}
              animate={show ? { opacity: 1, scale: 1 } : {}}
              transition={{ type: 'spring', stiffness: 380, damping: 20, delay: 0.1 + k * 0.05 }}
              style={{ transformOrigin: `${fx(n.f)}px ${sy(n.s)}px`, cursor: 'pointer' }}
              onClick={() => playNote(OPEN_STRINGS_MIDI[6 - n.s] + n.f)}
            >
              {active === `${n.s}-${n.f}` && <circle cx={fx(n.f)} cy={sy(n.s)} r="15" fill="#F0A63A" opacity=".35" />}
              <circle cx={fx(n.f)} cy={sy(n.s)} r={active === `${n.s}-${n.f}` ? 11.5 : 10} fill={n.root ? '#F0A63A' : '#F6EAD6'} stroke={n.root ? '#FFD27A' : 'none'} strokeWidth="2" />
              {n.l && (
                <text x={fx(n.f)} y={sy(n.s) + 3.6} textAnchor="middle" fontSize={String(n.l).length > 2 ? 8 : 10} pointerEvents="none" fontWeight="700" fill="#1F1711">{n.l}</text>
              )}
            </motion.g>
          ))}
        </svg>
      </div>
      {title && <figcaption className="mt-2 text-sm font-medium text-sand">{title} <span className="text-muted">· amber = root, click a note to hear it</span></figcaption>}
    </figure>
  )
}
