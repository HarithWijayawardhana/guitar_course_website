import { Fragment, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import { Compass, ArrowRight } from 'lucide-react'
import { site } from '../lib/content'
import { playNote, OPEN_STRINGS_MIDI } from '../lib/audio'
import { ease } from './motion'

const NOTES = ['♪', '♫', '♩', '♬']

function FloatingNotes() {
  const notes = useMemo(
    () => Array.from({ length: 16 }, (_, i) => ({
      glyph: NOTES[i % NOTES.length],
      left: `${(i * 61) % 100}%`,
      size: 14 + ((i * 7) % 22),
      dur: 14 + ((i * 5) % 12),
      delay: -((i * 3.7) % 20),
      opacity: 0.12 + ((i * 13) % 30) / 100,
    })),
    [],
  )
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {notes.map((n, i) => (
        <span key={i} className="floating-note absolute bottom-[-40px] text-amber-glow"
          style={{ left: n.left, fontSize: n.size, '--note-opacity': n.opacity, animation: `float-note ${n.dur}s linear ${n.delay}s infinite` }}>
          {n.glyph}
        </span>
      ))}
    </div>
  )
}

/** One string: hovering (or focusing) plucks it, the curve vibrates and decays, and you hear the note. */
function VibratingString({ y, width, thickness, midi, index }) {
  const amp = useMotionValue(0)
  const d = useTransform(amp, (a) => `M0 ${y} Q ${width / 2} ${y + a} ${width} ${y}`)
  const glow = useTransform(amp, (a) => Math.min(1, Math.abs(a) / 6))
  const reduce = useReducedMotion()
  const pluck = () => {
    playNote(midi, { gain: 0.18 })
    if (reduce) return
    const k = 9 - index * 0.6
    animate(amp, [0, k, -k * 0.8, k * 0.6, -k * 0.42, k * 0.28, -k * 0.16, k * 0.08, 0], { duration: 1.1, ease: 'easeOut' })
  }
  return (
    <g onPointerEnter={(e) => e.pointerType === 'mouse' && pluck()} onPointerDown={pluck} style={{ cursor: 'pointer', touchAction: 'pan-y' }}>
      <rect x="0" y={y - 9} width={width} height="18" fill="transparent" />
      <motion.path d={d} stroke="#FFD27A" strokeWidth={thickness + 4} fill="none" style={{ opacity: glow }} filter="url(#strGlow)" />
      <motion.path d={d} stroke="url(#strGrad)" strokeWidth={thickness} fill="none" strokeLinecap="round" />
    </g>
  )
}

export default function Hero() {
  const words = site.hero.headline.split(' ')
  const W = 1200
  return (
    <section className="relative isolate -mt-16 overflow-hidden pt-16">
      <div className="absolute inset-0 -z-10">
        <img src={site.hero.image} srcSet={`${site.hero.imageSmall} 900w, ${site.hero.image} 2000w`} sizes="100vw"
          alt={site.hero.imageAlt} fetchPriority="high" className="h-full w-full object-cover object-[70%_center] opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/85 to-ink-950/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-ink-950/40" />
      </div>
      <FloatingNotes />

      <div className="container-x relative flex min-h-[88vh] flex-col justify-center pb-52 pt-16 sm:pb-44">
        <motion.p className="eyebrow mb-5" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          48 stages · one continuous path
        </motion.p>
        <h1 className="max-w-4xl font-display text-[2.7rem] font-extrabold leading-[1.02] tracking-tight text-cream sm:text-6xl lg:text-7xl">
          {words.map((w, i) => (
            <Fragment key={i}>
            <motion.span className={`inline-block ${i >= words.length - 2 ? 'text-gradient' : ''}`}
              initial={{ opacity: 0, y: 40, rotateX: -60, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.8, ease, delay: 0.15 + i * 0.09 }}>
              {w}
            </motion.span>{i < words.length - 1 ? ' ' : ''}
            </Fragment>
          ))}
        </h1>
        <motion.p className="mt-6 max-w-xl text-lg leading-relaxed text-sand" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.75 }}>
          {site.hero.sub}
        </motion.p>
        <motion.div className="mt-9 flex flex-wrap gap-3" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.95 }}>
          <Link to="/placement" className="btn-primary px-6 py-3.5 text-base"><Compass size={19} />Take the Placement Quiz</Link>
          <Link to="/path" className="btn-ghost px-6 py-3.5 text-base">See the path <ArrowRight size={18} /></Link>
        </motion.div>
      </div>

      {/* Strings */}
      <motion.div className="absolute inset-x-0 bottom-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1, duration: 1 }}>
        <p className="container-x mb-2 text-xs font-medium text-muted" aria-hidden="true">Strum the strings ↓</p>
        <svg viewBox={`0 0 ${W} 120`} preserveAspectRatio="none" className="h-28 w-full" role="img" aria-label="Six guitar strings. Hover to strum them.">
          <defs>
            <linearGradient id="strGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={W} y2="0">
              <stop offset="0" stopColor="#C9772A" stopOpacity=".2" />
              <stop offset=".5" stopColor="#E8C36A" />
              <stop offset="1" stopColor="#C9772A" stopOpacity=".2" />
            </linearGradient>
            <filter id="strGlow" filterUnits="userSpaceOnUse" x="0" y="0" width={W} height="120"><feGaussianBlur stdDeviation="3" /></filter>
          </defs>
          {/* high e on top, low E at the bottom, like you see them looking down at the guitar */}
          {[5, 4, 3, 2, 1, 0].map((si, row) => (
            <VibratingString key={si} index={row} y={14 + row * 18} width={W} thickness={0.8 + row * 0.45} midi={OPEN_STRINGS_MIDI[si]} />
          ))}
        </svg>
      </motion.div>
    </section>
  )
}
