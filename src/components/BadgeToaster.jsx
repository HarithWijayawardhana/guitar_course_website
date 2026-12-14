import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BADGES } from '../lib/achievements'
import { actions, useProgress } from '../lib/progress'
import Icon from './Icon'

/** Pops a toast the first time a badge is earned. */
export default function BadgeToaster() {
  const s = useProgress()
  const [queue, setQueue] = useState([])
  useEffect(() => {
    const fresh = BADGES.filter((b) => !s.badgesSeen[b.id] && b.test(s))
    if (!fresh.length) return
    actions.markBadgesSeen(fresh.map((b) => b.id))
    // Placement can award many at once; show at most three.
    setQueue((q) => [...q, ...fresh.slice(0, 3)])
  }, [s])
  useEffect(() => {
    if (!queue.length) return
    const id = setTimeout(() => setQueue((q) => q.slice(1)), 4200)
    return () => clearTimeout(id)
  }, [queue])
  const b = queue[0]
  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-[90] -translate-x-1/2" aria-live="polite">
      <AnimatePresence mode="wait">
        {b && (
          <motion.div key={b.id}
            className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-amber-brand/40 bg-ink-850/95 py-3 pl-3 pr-5 shadow-glow backdrop-blur-xl"
            initial={{ y: 40, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}>
            <motion.span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-amber-glow to-amber-deep text-ink-950"
              initial={{ rotate: -30 }} animate={{ rotate: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 10 }}>
              <Icon name={b.icon} size={22} />
            </motion.span>
            <span>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-brand">Badge earned</span>
              <span className="block font-display font-bold text-cream">{b.title}</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
