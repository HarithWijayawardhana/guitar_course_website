import { Link } from 'react-router-dom'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Lock, Check, Clock } from 'lucide-react'
import { mainVideo, thumbnailFor, site } from '../lib/content'

const STATUS = {
  completed: { label: 'Completed', cls: 'bg-moss/15 text-moss' },
  known: { label: 'Known', cls: 'bg-gold/15 text-gold' },
  current: { label: 'You are here', cls: 'bg-amber-brand text-ink-950' },
  open: { label: 'Open', cls: 'bg-white/[0.07] text-sand' },
  locked: { label: 'Locked', cls: 'bg-white/[0.05] text-muted' },
  skipped: { label: 'Skipped', cls: 'bg-gold/15 text-gold' },
}

/** A stage card with a YouTube thumbnail and a 3D tilt that follows the pointer. */
export default function StageCard({ stage, status = 'open', compact = false }) {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 250, damping: 20 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), { stiffness: 250, damping: 20 })
  const glowX = useTransform(mx, [-0.5, 0.5], ['0%', '100%'])
  const glowY = useTransform(my, [-0.5, 0.5], ['0%', '100%'])
  const glow = useTransform([glowX, glowY], ([x, y]) => `radial-gradient(400px circle at ${x} ${y}, rgba(255,210,122,.12), transparent 45%)`)
  const thumb = thumbnailFor(mainVideo(stage)?.youtubeId)
  const st = STATUS[status] ?? STATUS.open
  const focusColor = site.focusColors[stage.focus] ?? '#F0A63A'

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const reset = () => {
    mx.set(0)
    my.set(0)
  }

  return (
    <motion.div style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }} onPointerMove={onMove} onPointerLeave={reset} className="group h-full">
      <Link
        to={`/stage/${stage.stage}`}
        className={`card relative flex h-full flex-col overflow-hidden transition-shadow duration-300 hover:shadow-glow ${status === 'current' ? 'ring-2 ring-amber-brand/70' : ''} ${status === 'locked' ? 'opacity-70' : ''}`}
        aria-label={`Stage ${stage.stage}: ${stage.title} (${st.label})`}
      >
        <motion.div className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: glow }} />
        <div className={`relative overflow-hidden bg-ink-700 ${compact ? 'aspect-[16/8]' : 'aspect-video'}`}>
          {thumb && <img src={thumb} alt={`Video thumbnail for Stage ${stage.stage}: ${stage.title}`} loading="lazy" decoding="async"
            className={`h-full w-full object-cover transition duration-700 group-hover:scale-105 ${status === 'locked' ? 'grayscale' : ''}`} />}
          <div className="absolute inset-0 bg-gradient-to-t from-ink-850 via-ink-850/10 to-transparent" />
          <span className="absolute left-3 top-3 rounded-lg bg-ink-950/80 px-2 py-1 font-display text-sm font-extrabold text-cream backdrop-blur">
            {String(stage.stage).padStart(2, '0')}
          </span>
          <span className={`absolute right-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${st.cls}`}>
            {status === 'locked' && <Lock size={11} />}
            {status === 'completed' && <Check size={11} />}
            {st.label}
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-2 p-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: focusColor }}>{stage.focus}</span>
          <h3 className="font-display text-lg font-bold leading-snug text-cream">{stage.title}</h3>
          {!compact && <p className="line-clamp-2 text-sm text-muted">{stage.tagline}</p>}
          <span className="mt-auto flex items-center gap-1.5 pt-1 text-xs text-muted"><Clock size={12} aria-hidden="true" />{stage.estimatedTime} · {stage.dailyMinutes} min/day</span>
        </div>
      </Link>
    </motion.div>
  )
}
