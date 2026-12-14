import { Link } from 'react-router-dom'
import Logo from './Logo'

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-white/[0.06] bg-ink-950/60">
      <div className="container-x grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo showTag />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            One continuous path from your first chord to your own sound. Video lessons are embedded from YouTube and belong to their creators.
          </p>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold text-cream">Learn</h2>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link className="hover:text-amber-glow" to="/path">The learning path</Link></li>
            <li><Link className="hover:text-amber-glow" to="/placement">Placement quiz</Link></li>
            <li><Link className="hover:text-amber-glow" to="/stage/1">Start at Stage 1</Link></li>
            <li><Link className="hover:text-amber-glow" to="/chords">Chord library</Link></li>
            <li><Link className="hover:text-amber-glow" to="/arpeggios">Arpeggio library</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold text-cream">Practise</h2>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link className="hover:text-amber-glow" to="/practice">Practice dashboard</Link></li>
            <li><Link className="hover:text-amber-glow" to="/practice#reviews">Today's reviews</Link></li>
            <li><Link className="hover:text-amber-glow" to="/practice#badges">Badges</Link></li>
          </ul>
        </div>
      </div>
      <div className="container-x pb-8 text-xs text-ink-500">© {new Date().getFullYear()} Fretpath. Your progress is saved in this browser.</div>
    </footer>
  )
}
