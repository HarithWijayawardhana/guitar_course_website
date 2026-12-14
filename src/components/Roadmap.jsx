import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useSpring } from 'framer-motion'
import { Check, Lock, BookCheck } from 'lucide-react'
import { stages, mainVideo, thumbnailFor, site } from '../lib/content'
import { useProgress, stageStatus } from '../lib/progress'

/**
 * The full learning path as a vertical road. The line draws itself as you scroll; completed
 * and known stages glow; the current stage pulses. Cards alternate sides on wide screens.
 */
export default function Roadmap() {
  const s = useProgress()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 70%'] })
  const draw = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  return (
    <div ref={ref} className="relative">
      {/* the path */}
      <div className="absolute bottom-0 left-6 top-0 w-1 -translate-x-1/2 rounded-full bg-white/[0.06] md:left-1/2" aria-hidden="true" />
      <motion.div className="absolute bottom-0 left-6 top-0 w-1 origin-top -translate-x-1/2 rounded-full bg-gradient-to-b from-amber-glow via-amber-brand to-amber-deep shadow-[0_0_18px_rgba(240,166,58,.55)] md:left-1/2"
        style={{ scaleY: draw }} aria-hidden="true" />

      <ol className="relative flex flex-col gap-6 md:gap-4">
        {stages.map((st, i) => {
          const status = stageStatus(s, st.stage)
          const left = i % 2 === 0
          const thumb = thumbnailFor(mainVideo(st)?.youtubeId, 'mqdefault')
          const done = status === 'completed' || status === 'known'
          const color = site.focusColors[st.focus]
          return (
            <li key={st.stage} id={`stage-${st.stage}`} className="relative grid grid-cols-[48px_1fr] items-center md:grid-cols-[1fr_64px_1fr]">
              {/* node */}
              <div className="relative z-10 flex justify-center md:col-start-2 md:row-start-1">
                <motion.span
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                  className={`relative flex h-11 w-11 items-center justify-center rounded-full border-2 font-display text-sm font-extrabold
                    ${status === 'current' ? 'border-amber-glow bg-amber-brand text-ink-950' : done ? 'border-amber-brand bg-ink-800 text-amber-glow shadow-[0_0_22px_rgba(240,166,58,.55)]' : status === 'locked' ? 'border-ink-600 bg-ink-900 text-ink-500' : 'border-ink-500 bg-ink-850 text-sand'}`}
                >
                  {status === 'current' && <span className="animate-pulse-ring absolute inset-0 rounded-full bg-amber-brand/60" aria-hidden="true" />}
                  <span className="relative">{status === 'completed' ? <Check size={18} /> : status === 'known' ? <BookCheck size={17} /> : st.stage}</span>
                </motion.span>
              </div>
              {/* card */}
              <motion.div
                className={`col-start-2 md:row-start-1 ${left ? 'md:col-start-1 md:pr-2' : 'md:col-start-3 md:pl-2'}`}
                initial={{ opacity: 0, x: left ? -40 : 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link to={`/stage/${st.stage}`}
                  className={`group card flex items-center gap-4 p-3 transition duration-300 hover:-translate-y-0.5 hover:shadow-glow ${left ? 'md:flex-row-reverse md:text-right' : ''} ${status === 'current' ? 'ring-2 ring-amber-brand/70' : ''} ${status === 'locked' ? 'opacity-60' : ''}`}>
                  <span className="relative h-16 w-28 shrink-0 overflow-hidden rounded-lg bg-ink-700">
                    {thumb && <img src={thumb} alt={`Thumbnail for ${st.title}`} loading="lazy" decoding="async" className={`h-full w-full object-cover transition duration-500 group-hover:scale-110 ${status === 'locked' ? 'grayscale' : ''}`} />}
                    {status === 'locked' && <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-sand"><Lock size={16} /></span>}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color }}>
                      Stage {st.stage} · {st.focus}
                    </span>
                    <span className="mt-0.5 block font-display text-base font-bold leading-snug text-cream sm:text-lg">{st.title}</span>
                    <span className="mt-0.5 block text-xs text-muted">
                      {status === 'known' ? 'Known · open any time to review' : status === 'current' ? 'You are here' : status === 'completed' ? 'Completed' : st.estimatedTime}
                    </span>
                  </span>
                </Link>
              </motion.div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
