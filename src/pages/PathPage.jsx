import { Link } from 'react-router-dom'
import { Compass, PlayCircle, RotateCcw } from 'lucide-react'
import Roadmap from '../components/Roadmap'
import ProgressBar from '../components/ProgressBar'
import { Page, Reveal } from '../components/motion'
import { getStage, TOTAL_STAGES } from '../lib/content'
import { useProgress, currentStage, overallProgress } from '../lib/progress'

export default function PathPage() {
  const s = useProgress()
  const cur = getStage(currentStage(s))
  const prog = overallProgress(s)
  return (
    <Page className="container-x pb-10 pt-10">
      <Reveal className="mx-auto max-w-3xl text-center">
        <p className="eyebrow">The learning path</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold sm:text-6xl">{TOTAL_STAGES} stages. One direction.</h1>
        <p className="mt-4 text-lg text-sand">Every stage builds on the one before. Finish a stage's check to unlock the next one. Stages before your starting point stay open for review.</p>
      </Reveal>

      <Reveal delay={0.1} className="card sticky top-20 z-30 mx-auto mt-10 max-w-3xl p-5 backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-4">
          <div className="min-w-[200px] flex-1">
            <div className="flex items-baseline justify-between text-sm">
              <span className="font-semibold text-cream">Stage {cur.stage} of {TOTAL_STAGES}</span>
              <span className="font-display font-bold text-amber-glow">{prog.percent}%</span>
            </div>
            <ProgressBar value={prog.percent} className="mt-2" label={`Stage ${cur.stage} of ${TOTAL_STAGES}, ${prog.percent}% complete`} />
          </div>
          <a href={`#stage-${cur.stage}`} className="btn-ghost py-2 text-sm">Jump to current</a>
          <Link to={`/stage/${cur.stage}`} className="btn-primary py-2 text-sm"><PlayCircle size={16} />Continue</Link>
        </div>
        {s.placement ? (
          <p className="mt-3 flex items-center gap-2 text-xs text-muted">
            Placed at Stage {s.placement.startStage}. {s.placement.knownStages.length} stages marked Known.
            <Link to="/placement" className="inline-flex items-center gap-1 font-semibold text-amber-brand hover:underline"><RotateCcw size={12} />Retake</Link>
          </p>
        ) : (
          <p className="mt-3 text-xs text-muted">Not a beginner? <Link to="/placement" className="font-semibold text-amber-brand hover:underline"><Compass size={12} className="mr-0.5 inline" />Take the placement quiz</Link> to skip what you know.</p>
        )}
      </Reveal>

      <div className="mx-auto mt-14 max-w-5xl">
        <Roadmap />
      </div>
    </Page>
  )
}
