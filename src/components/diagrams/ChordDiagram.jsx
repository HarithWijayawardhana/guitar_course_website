import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import { Volume2 } from 'lucide-react'
import { chords } from '../../lib/content'
import { strumChord } from '../../lib/audio'

const STRINGS = 6
const W = 150
const PAD_L = 34 // room for the "10fr" position label
const PAD_R = 16
const TOP = 40
const FRET_H = 26

/**
 * An SVG chord box. Pass `chord` (a key in chords.json) or a custom `{ name, frets, fingers, barre }`.
 * Finger dots drop onto the fretboard one by one when the diagram scrolls into view; click to hear it.
 */
export default function ChordDiagram({ chord, name, frets, fingers, barre, size = 1, showName = true, animate = true, playable = true }) {
  const data = chord ? chords[chord] : { name, frets, fingers, barre }
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  if (!data?.frets) return null

  const fretted = data.frets.filter((f) => f > 0)
  const maxF = Math.max(0, ...fretted)
  const minF = fretted.length ? Math.min(...fretted) : 1
  const start = maxF <= 4 ? 1 : minF
  const rows = Math.max(4, maxF - start + 1)
  const gap = (W - PAD_L - PAD_R) / (STRINGS - 1)
  const H = TOP + rows * FRET_H + 16
  const x = (i) => PAD_L + i * gap // i: 0 = low E
  const y = (f) => TOP + (f - start + 0.5) * FRET_H
  const show = !animate || inView
  const label = data.name ?? chord

  const dots = data.frets
    .map((f, i) => ({ f, i, finger: data.fingers?.[i] ?? 0 }))
    .filter((d) => d.f > 0 && !(data.barre && d.f === data.barre.fret && d.finger === data.fingers?.[6 - data.barre.from]))

  const play = () => playable && strumChord(data.frets)

  return (
    <figure ref={ref} className="inline-flex flex-col items-center" style={{ width: W * size }}>
      <button
        type="button"
        onClick={play}
        disabled={!playable}
        className="group relative rounded-xl p-1 transition hover:bg-white/[0.03] disabled:cursor-default"
        aria-label={playable ? `${label} chord diagram. Press to hear it.` : `${label} chord diagram`}
      >
        <svg viewBox={`0 0 ${W} ${H}`} width={W * size} height={H * size} role="img" aria-hidden="true">
          {/* nut or starting fret label */}
          {start === 1 ? (
            <rect x={PAD_L - 2} y={TOP - 4} width={W - PAD_L - PAD_R + 4} height="5" rx="1.5" fill="#F6EAD6" />
          ) : (
            <text x={PAD_L - 10} y={y(start) + 4} textAnchor="end" fontSize="11" fill="#CDB99F" fontWeight="600">{start}fr</text>
          )}
          {/* frets */}
          {Array.from({ length: rows + 1 }, (_, r) => (
            <line key={r} x1={PAD_L} x2={W - PAD_R} y1={TOP + r * FRET_H} y2={TOP + r * FRET_H} stroke="#57463A" strokeWidth="1.5" />
          ))}
          {/* strings: thicker for bass */}
          {Array.from({ length: STRINGS }, (_, i) => (
            <line key={i} x1={x(i)} x2={x(i)} y1={TOP} y2={TOP + rows * FRET_H} stroke="#A8957F" strokeWidth={1.8 - i * 0.18} />
          ))}
          {/* open / muted markers */}
          {data.frets.map((f, i) =>
            f === 0 ? (
              <circle key={i} cx={x(i)} cy={TOP - 14} r="5" fill="none" stroke="#CDB99F" strokeWidth="1.6" />
            ) : f < 0 ? (
              <g key={i} stroke="#8a7866" strokeWidth="1.8" strokeLinecap="round">
                <line x1={x(i) - 4.5} x2={x(i) + 4.5} y1={TOP - 18.5} y2={TOP - 9.5} />
                <line x1={x(i) + 4.5} x2={x(i) - 4.5} y1={TOP - 18.5} y2={TOP - 9.5} />
              </g>
            ) : null,
          )}
          {/* barre */}
          {data.barre && (
            <motion.rect
              x={x(6 - data.barre.from) - 9}
              y={y(data.barre.fret) - 9}
              height="18"
              rx="9"
              fill="url(#chordDot)"
              initial={{ width: 18, opacity: 0 }}
              animate={show ? { width: x(6 - data.barre.to) - x(6 - data.barre.from) + 18, opacity: 1 } : {}}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            />
          )}
          <defs>
            <radialGradient id="chordDot" cx="35%" cy="30%" r="80%">
              <stop offset="0" stopColor="#FFD27A" />
              <stop offset="1" stopColor="#E08E2E" />
            </radialGradient>
          </defs>
          {dots.map((d, k) => (
            <motion.g
              key={d.i}
              initial={{ opacity: 0, y: -18, scale: 0.4 }}
              animate={show ? { opacity: 1, y: 0, scale: 1 } : {}}
              transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.15 + k * 0.12 }}
              style={{ transformOrigin: `${x(d.i)}px ${y(d.f)}px` }}
            >
              <circle cx={x(d.i)} cy={y(d.f)} r="9" fill="url(#chordDot)" />
              {d.finger > 0 && (
                <text x={x(d.i)} y={y(d.f) + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1F1711">{d.finger}</text>
              )}
            </motion.g>
          ))}
        </svg>
        {playable && (
          <span className="absolute right-1 top-1 rounded-full bg-ink-700/80 p-1 text-amber-brand opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
            <Volume2 size={12} />
          </span>
        )}
      </button>
      {showName && <figcaption className="mt-1 text-center text-sm font-semibold text-cream">{label}</figcaption>}
    </figure>
  )
}
