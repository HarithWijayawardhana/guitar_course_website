import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { stages, site } from '../lib/content'

const MILESTONES = [1, 5, 9, 15, 19, 24, 28, 34, 37, 42, 44, 48]

/** Home-page teaser: a winding path that draws itself, with milestone stages popping in along it. */
export default function RoadmapPreview() {
  const W = 1100
  const H = 300
  const pts = MILESTONES.map((n, i) => {
    const x = 40 + (i / (MILESTONES.length - 1)) * (W - 80)
    const y = H / 2 + Math.sin(i * 1.05) * 85
    return { n, x, y, st: stages.find((s) => s.stage === n) }
  })
  const d = pts.reduce((acc, p, i) => {
    if (i === 0) return `M${p.x} ${p.y}`
    const prev = pts[i - 1]
    const mx = (prev.x + p.x) / 2
    return `${acc} C${mx} ${prev.y} ${mx} ${p.y} ${p.x} ${p.y}`
  }, '')

  return (
    <div className="relative overflow-x-auto pb-2">
      <svg viewBox={`0 0 ${W} ${H}`} className="min-w-[760px] w-full" role="img" aria-label="Preview of the learning path from Stage 1 to Stage 48">
        <defs>
          <linearGradient id="prevPath" x1="0" x2="1">
            <stop offset="0" stopColor="#FFD27A" />
            <stop offset=".5" stopColor="#F0A63A" />
            <stop offset="1" stopColor="#C9772A" />
          </linearGradient>
        </defs>
        <path d={d} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="6" strokeLinecap="round" />
        <motion.path d={d} fill="none" stroke="url(#prevPath)" strokeWidth="4" strokeLinecap="round"
          initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 2.4, ease: 'easeInOut' }} style={{ filter: 'drop-shadow(0 0 8px rgba(240,166,58,.6))' }} />
        {pts.map((p, i) => (
          <motion.g key={p.n} initial={{ opacity: 0, scale: 0 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: '-80px' }}
            transition={{ delay: 0.2 + (i / pts.length) * 2.2, type: 'spring', stiffness: 380, damping: 16 }}
            style={{ transformOrigin: `${p.x}px ${p.y}px` }}>
            <Link to={`/stage/${p.n}`} aria-label={`Stage ${p.n}: ${p.st?.title}`}>
              <circle cx={p.x} cy={p.y} r="17" fill="#18120d" stroke={site.focusColors[p.st?.focus] ?? '#F0A63A'} strokeWidth="3" />
              <text x={p.x} y={p.y + 4.5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#F6EAD6" fontFamily="Bricolage Grotesque, sans-serif">{p.n}</text>
              <text x={p.x} y={p.y + (i % 2 ? -30 : 38)} textAnchor="middle" fontSize="12" fill="#CDB99F" fontWeight="600">
                {(p.st?.title ?? '').split(':')[0].replace(/^(The|Your) /, '').slice(0, 22)}
              </text>
            </Link>
          </motion.g>
        ))}
      </svg>
    </div>
  )
}
