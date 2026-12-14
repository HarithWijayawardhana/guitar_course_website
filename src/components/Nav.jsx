import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Activity, Gauge, Menu, X, Flame, UserRound } from 'lucide-react'
import Logo from './Logo'
import PracticeTimer from './PracticeTimer'
import { tools } from '../lib/tools'
import { useProgress, streak } from '../lib/progress'
import { useCurrentUser } from '../lib/auth'

const LINKS = [
  ['/', 'Home'],
  ['/path', 'Learning Path'],
  ['/chords', 'Chords'],
  ['/arpeggios', 'Arpeggios'],
  ['/practice', 'Practice'],
  ['/placement', 'Placement Quiz'],
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const loc = useLocation()
  const s = useProgress()
  const days = streak(s)
  const user = useCurrentUser()
  useEffect(() => setOpen(false), [loc.pathname])
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'border-b border-white/[0.06] bg-ink-950/75 backdrop-blur-xl' : 'bg-transparent'}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-amber-brand focus:px-4 focus:py-2 focus:text-ink-950">Skip to content</a>
      <nav className="container-x flex h-16 items-center gap-4" aria-label="Main">
        <Link to="/" aria-label="Fretpath home" className="shrink-0"><Logo size={32} /></Link>
        <ul className="ml-6 hidden items-center gap-1 lg:flex">
          {LINKS.map(([to, label]) => (
            <li key={to}>
              <NavLink to={to} end={to === '/'} className="relative block rounded-full px-3.5 py-2 text-sm font-medium">
                {({ isActive }) => (
                  <>
                    {isActive && <motion.span layoutId="navpill" className="absolute inset-0 rounded-full bg-white/[0.07]" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                    <span className={`relative ${isActive ? 'text-cream' : 'text-sand hover:text-cream'}`}>{label}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="ml-auto flex items-center gap-2">
          {days > 0 && (
            <span className="hidden items-center gap-1 rounded-full bg-ember/12 px-2.5 py-1.5 text-sm font-semibold text-ember sm:flex" title={`${days}-day practice streak`}>
              <Flame size={15} aria-hidden="true" />{days}<span className="sr-only">-day streak</span>
            </span>
          )}
          <PracticeTimer compact />
          <button className="tool-btn" onClick={() => tools.openMetronome()} aria-label="Open metronome"><Activity size={18} /></button>
          <button className="tool-btn" onClick={tools.openTuner} aria-label="Open tuner"><Gauge size={18} /></button>
          <Link to="/account" className={user ? 'flex items-center gap-1.5 rounded-full bg-amber-brand/12 py-1.5 pl-2 pr-3 text-sm font-semibold text-amber-glow' : 'tool-btn'}
            aria-label={user ? `Account: ${user}` : 'Sign in or create an account'} title={user ? `Signed in as ${user}` : 'Sign in'}>
            <UserRound size={18} aria-hidden="true" />{user && <span className="hidden max-w-24 truncate sm:inline">{user}</span>}
          </Link>
          <button className="tool-btn lg:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-menu" aria-label="Menu">
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.ul id="mobile-menu" className="container-x flex flex-col gap-1 overflow-hidden border-t border-white/[0.06] bg-ink-950/95 pb-4 lg:hidden"
            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
            {LINKS.map(([to, label]) => (
              <li key={to}>
                <NavLink to={to} end={to === '/'} className={({ isActive }) => `block rounded-xl px-4 py-3 font-medium ${isActive ? 'bg-white/[0.07] text-cream' : 'text-sand'}`}>{label}</NavLink>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  )
}
