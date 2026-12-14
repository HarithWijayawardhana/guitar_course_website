import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Nav from './components/Nav'
import Footer from './components/Footer'
import ToolsDrawer from './components/tools/ToolsDrawer'
import BadgeToaster from './components/BadgeToaster'
import Home from './pages/Home'
import PathPage from './pages/PathPage'
const StagePage = lazy(() => import('./pages/StagePage'))
const PlacementPage = lazy(() => import('./pages/PlacementPage'))
const PracticePage = lazy(() => import('./pages/PracticePage'))
const AccountPage = lazy(() => import('./pages/AccountPage'))
const ChordsPage = lazy(() => import('./pages/ChordsPage'))
const ArpeggiosPage = lazy(() => import('./pages/ArpeggiosPage'))
import NotFound from './pages/NotFound'
import { getStage } from './lib/content'

const TITLES = { '/': 'Learn Guitar on One Continuous Path', '/path': 'The Learning Path', '/placement': 'Find Your Starting Stage', '/practice': 'Practice', '/account': 'Your Account', '/chords': 'Chord Library', '/arpeggios': 'Arpeggio Library' }

export default function App() {
  const location = useLocation()

  useEffect(() => {
    if (!location.hash) window.scrollTo({ top: 0, behavior: 'instant' })
    const m = location.pathname.match(/^\/stage\/(\d+)/)
    const st = m && getStage(m[1])
    document.title = `${st ? `Stage ${st.stage}: ${st.title}` : TITLES[location.pathname] ?? 'Page Not Found'} · Fretpath`
  }, [location.pathname, location.hash])

  // Each stage gets its own transition, so key on the full path.
  return (
    <div className="flex min-h-screen flex-col">
      <Nav />
      <Suspense fallback={<div className="min-h-[70vh]" />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/path" element={<PathPage />} />
          <Route path="/stage/:n" element={<StagePage />} />
          <Route path="/placement" element={<PlacementPage />} />
          <Route path="/practice" element={<PracticePage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/chords" element={<ChordsPage />} />
          <Route path="/arpeggios" element={<ArpeggiosPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AnimatePresence>
      </Suspense>
      <div className="mt-auto"><Footer /></div>
      <ToolsDrawer />
      <BadgeToaster />
    </div>
  )
}
