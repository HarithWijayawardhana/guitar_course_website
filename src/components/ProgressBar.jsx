import { motion } from 'framer-motion'
import { ease } from './motion'

export default function ProgressBar({ value, label, className = '', height = 'h-2.5', showShimmer = true }) {
  const pct = Math.max(0, Math.min(100, value))
  return (
    <div className={className}>
      <div
        className={`relative ${height} w-full overflow-hidden rounded-full bg-white/[0.07]`}
        role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} aria-label={label}
      >
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-amber-deep via-amber-brand to-amber-glow"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1.1, ease }}
        >
          {showShimmer && pct > 0 && <div className="shimmer absolute inset-0" />}
        </motion.div>
      </div>
    </div>
  )
}
