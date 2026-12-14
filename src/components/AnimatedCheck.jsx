import { motion } from 'framer-motion'

/** A checkmark that draws itself. */
export default function AnimatedCheck({ size = 22, checked = true, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <motion.circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" strokeWidth="1.8"
        initial={false} animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0.35 }}
        transition={{ duration: 0.45, ease: 'easeOut' }} />
      <motion.path d="M7.2 12.4l3.2 3.2 6.6-7" fill="none" stroke="currentColor" strokeWidth="2.2"
        strokeLinecap="round" strokeLinejoin="round"
        initial={false} animate={{ pathLength: checked ? 1 : 0 }}
        transition={{ duration: 0.35, delay: checked ? 0.3 : 0, ease: 'easeOut' }} />
    </svg>
  )
}
