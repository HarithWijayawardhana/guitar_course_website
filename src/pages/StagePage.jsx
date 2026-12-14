import { useEffect, useState } from 'react'
import { Link, useParams, Navigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Clock, Target, Activity, Lock, Music, TriangleAlert, Lightbulb, Timer, ChevronDown, BookCheck } from 'lucide-react'
import YouTubePlayer from '../components/YouTubePlayer'
import Diagram from '../components/diagrams/Diagram'
import ChordDiagram from '../components/diagrams/ChordDiagram'
import StageQuiz from '../components/StageQuiz'
import AnimatedCheck from '../components/AnimatedCheck'
import Confetti from '../components/Confetti'
import ProgressBar from '../components/ProgressBar'
import Rich from '../components/Rich'
import { Page, Reveal } from '../components/motion'
import { getStage, TOTAL_STAGES, site, chords, useStageDetail } from '../lib/content'
import { actions, getStageProgress, isKnown, isUnlocked, stageCompletion, useProgress } from '../lib/progress'
import { tools } from '../lib/tools'
import { timer } from '../lib/timer'

const SECTIONS = [
  ['lesson', 'Lesson'],
  ['theory', 'Theory'],
  ['practice', 'Practice'],
  ['song', 'Song'],
  ['mistakes', 'Mistakes'],
  ['check', 'Check'],
]
const ROUTINE_COLORS = ['#E8C36A', '#F0A63A', '#E0684B', '#8FBF7A', '#7FB6C9', '#C9772A']

function Section({ id, title, eyebrow, children }) {
  return (
    <section id={id} className="scroll-mt-36 py-12" aria-labelledby={`${id}-h`}>
      <Reveal>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 id={`${id}-h`} className="mt-2 font-display text-3xl font-extrabold">{title}</h2>
      </Reveal>
      <div className="mt-6">{children}</div>
    </section>
  )
}

function Mistake({ m }) {
  const [open, setOpen] = useState(false)
  return (
    <li className="card overflow-hidden">
      <button className="flex w-full items-center gap-3 p-5 text-left" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <TriangleAlert size={18} className="shrink-0 text-ember" aria-hidden="true" />
        <span className="flex-1 font-semibold text-cream"><Rich text={m.mistake} /></span>
        <motion.span animate={{ rotate: open ? 180 : 0 }}><ChevronDown size={18} className="text-muted" /></motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
            <p className="flex gap-3 px-5 pb-5 text-sm leading-relaxed text-sand">
              <Lightbulb size={18} className="mt-0.5 shrink-0 text-moss" aria-hidden="true" />
              <span><strong className="text-moss">Fix: </strong><Rich text={m.fix} /></span>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  )
}

export default function StagePage() {
  const { n } = useParams()
  const meta = getStage(n)
  const detail = useStageDetail(n)
  const stage = detail ?? meta
  const s = useProgress()
  const [celebrate, setCelebrate] = useState(0)
  const [active, setActive] = useState('lesson')

  useEffect(() => {
    if (stage) timer.setStage(stage.stage)
  }, [stage])

  useEffect(() => {
    const els = SECTIONS.map(([id]) => document.getElementById(id)).filter(Boolean)
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-40% 0px -55% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [n, detail])

  if (!meta) return <Navigate to="/path" replace />
  const p = getStageProgress(s, stage.stage)
  const unlocked = isUnlocked(s, stage.stage)
  const known = isKnown(s, stage.stage)
  const completion = stageCompletion(s, stage)
  const color = site.focusColors[stage.focus]
  const prev = getStage(stage.stage - 1)
  const next = getStage(stage.stage + 1)
  const mainId = stage.videos?.find((v) => v.main)?.youtubeId ?? stage.videos?.[0]?.youtubeId

  const toggleComplete = () => {
    const done = !p.completed
    actions.setComplete(stage.stage, done)
    if (done) setCelebrate((c) => c + 1)
  }

  return (
    <Page className="pb-10">
      <Confetti fire={celebrate} pieces={110} />
      {/* Header */}
      <header className="relative overflow-hidden border-b border-white/[0.06]">
        <div className="absolute inset-0 -z-10 opacity-30" style={{ background: `radial-gradient(700px 300px at 15% 0%, ${color}33, transparent 70%)` }} />
        <div className="container-x py-10">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <Link to="/path" className="hover:text-amber-glow">Learning Path</Link> <span aria-hidden="true">/</span> Stage {stage.stage}
          </nav>
          <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px] [&>*]:min-w-0">
            <div>
              <motion.div className="flex flex-wrap items-center gap-3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <span className="rounded-lg bg-amber-brand px-2.5 py-1 font-display text-sm font-extrabold text-ink-950">Stage {stage.stage} / {TOTAL_STAGES}</span>
                <span className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color }}>{stage.focus}</span>
                {known && <span className="inline-flex items-center gap-1 rounded-full bg-gold/15 px-2.5 py-1 text-xs font-bold text-gold"><BookCheck size={12} />Known</span>}
              </motion.div>
              <motion.h1 className="mt-4 font-display text-4xl font-extrabold leading-tight sm:text-5xl" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
                {stage.title}
              </motion.h1>
              <motion.p className="mt-3 max-w-2xl text-lg text-sand" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>{stage.tagline}</motion.p>
              <div className="mt-5 flex flex-wrap gap-4 text-sm text-muted">
                <span className="flex items-center gap-1.5"><Clock size={15} />{stage.estimatedTime}</span>
                <span className="flex items-center gap-1.5"><Timer size={15} />{stage.dailyMinutes} min a day</span>
              </div>
            </div>
            <motion.div className="card p-5" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-cream"><Target size={16} className="text-amber-brand" />Learning goals</h2>
              <ul className="mt-3 space-y-2">
                {(stage.goals ?? []).map((g, i) => (
                  <motion.li key={i} className="flex gap-2 text-sm text-sand" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.07 }}>
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-brand" />{g}
                  </motion.li>
                ))}
              </ul>
              <div className="mt-4 border-t border-white/[0.06] pt-4">
                <div className="flex justify-between text-xs text-muted"><span>Stage progress</span><span>{Math.round(completion * 100)}%</span></div>
                <ProgressBar value={completion * 100} height="h-2" className="mt-1.5" label="Stage progress" />
                <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
                  <li className={p.watched?.[mainId] ? 'text-moss' : ''}>{p.watched?.[mainId] ? '✓' : '○'} Main video</li>
                  <li className={p.quizPassed ? 'text-moss' : ''}>{p.quizPassed ? '✓' : '○'} Check passed</li>
                  <li className={p.completed ? 'text-moss' : ''}>{p.completed ? '✓' : '○'} Completed</li>
                </ul>
              </div>
            </motion.div>
          </div>
        </div>
      </header>

      {!unlocked && (
        <div className="container-x mt-6">
          <div className="flex flex-col gap-3 rounded-2xl border border-amber-brand/30 bg-amber-brand/[0.06] p-5 sm:flex-row sm:items-center">
            <Lock className="shrink-0 text-amber-brand" />
            <p className="flex-1 text-sm text-sand">This stage unlocks when you pass Stage {stage.stage - 1}'s check. You can look around, or unlock it now if you already know the material.</p>
            <div className="flex gap-2">
              <Link to={`/stage/${stage.stage - 1}`} className="btn-ghost py-2 text-sm">Go to Stage {stage.stage - 1}</Link>
              <button onClick={() => actions.unlock(stage.stage)} className="btn-primary py-2 text-sm">Unlock anyway</button>
            </div>
          </div>
        </div>
      )}

      {/* Sticky section nav */}
      <nav className="sticky top-16 z-30 border-b border-white/[0.06] bg-ink-950/80 backdrop-blur-xl" aria-label="Stage sections">
        <ul className="container-x flex gap-1 overflow-x-auto py-2">
          {SECTIONS.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} className="relative block whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium" aria-current={active === id ? 'true' : undefined}>
                {active === id && <motion.span layoutId="secpill" className="absolute inset-0 rounded-full bg-amber-brand/15 ring-1 ring-amber-brand/40" />}
                <span className={`relative ${active === id ? 'text-amber-glow' : 'text-sand'}`}>{label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="container-x">
        <Section id="lesson" eyebrow="Watch" title="Video lesson">
          <YouTubePlayer stage={stage.stage} videos={stage.videos ?? []} />
        </Section>

        {!detail ? (
          <div className="space-y-4 py-12" aria-busy="true" aria-label="Loading lesson">
            {[0, 1, 2].map((k) => <div key={k} className="shimmer h-32 rounded-2xl bg-white/[0.03]" />)}
          </div>
        ) : (<>
        <Section id="theory" eyebrow="Understand" title="Theory">
          <div className="space-y-12">
            {stage.theory.map((t, i) => (
              <Reveal key={i} className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] [&>*]:min-w-0">
                <div className="prose-fp max-w-2xl">
                  <h3 className="mb-3 font-display text-xl font-bold text-cream">{t.heading}</h3>
                  {t.body?.map((para, j) => <p key={j}><Rich text={para} /></p>)}
                  {t.list && <ul>{t.list.map((li, j) => <li key={j}><Rich text={li} /></li>)}</ul>}
                </div>
                {t.diagrams?.length > 0 && (
                  <div className="card flex flex-wrap items-start justify-center gap-5 self-start p-5">
                    {t.diagrams.map((d, j) => <Diagram key={j} d={d} />)}
                  </div>
                )}
              </Reveal>
            ))}
          </div>
        </Section>

        <Section id="practice" eyebrow="Do" title="Practice">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 [&>*]:min-w-0">
            {stage.exercises.map((e, i) => (
              <Reveal key={i} delay={i * 0.06} className="card flex flex-col p-6">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-lg font-bold text-cream">{e.title}</h3>
                  {e.minutes && <span className="shrink-0 rounded-full bg-white/[0.06] px-2.5 py-1 text-xs text-sand">{e.minutes} min</span>}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-sand"><Rich text={e.description} /></p>
                {e.diagram && <div className="mt-4 flex justify-center"><Diagram d={e.diagram} /></div>}
                {e.targetBpm && (
                  <div className="mt-auto flex flex-wrap items-center gap-3 pt-5">
                    <div className="flex items-center gap-2 font-display text-sm font-bold">
                      <span className="rounded-lg bg-white/[0.06] px-2 py-1 text-sand">{e.startBpm ?? e.targetBpm}</span>
                      <span className="text-muted">→</span>
                      <span className="rounded-lg bg-amber-brand/15 px-2 py-1 text-amber-glow">{e.targetBpm} BPM</span>
                    </div>
                    <button className="btn-ghost ml-auto py-2 text-sm" onClick={() => tools.openMetronome(e.startBpm ?? e.targetBpm)}>
                      <Activity size={15} />Metronome at {e.startBpm ?? e.targetBpm}
                    </button>
                  </div>
                )}
              </Reveal>
            ))}
          </div>

          <Reveal className="card mt-8 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold text-cream">Today's {stage.dailyMinutes}-minute routine</h3>
                <p className="text-sm text-muted">Do this every day while you're on this stage. The review block keeps older skills alive.</p>
              </div>
              <button className="btn-primary py-2.5" onClick={() => timer.start(stage.stage)}><Timer size={16} />Start practice timer</button>
            </div>
            <div className="mt-6 flex h-3 overflow-hidden rounded-full" aria-hidden="true">
              {stage.routine.map((r, i) => (
                <motion.div key={i} style={{ background: ROUTINE_COLORS[i % ROUTINE_COLORS.length] }}
                  initial={{ width: 0 }} whileInView={{ width: `${(r.minutes / stage.dailyMinutes) * 100}%` }} viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: i * 0.12 }} className="h-full border-r-2 border-ink-850 last:border-0" />
              ))}
            </div>
            <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {stage.routine.map((r, i) => (
                <li key={i} className="rounded-xl bg-white/[0.03] p-4">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: ROUTINE_COLORS[i % ROUTINE_COLORS.length] }} />
                    <span className="text-sm font-semibold text-cream">{r.label}</span>
                    <span className="ml-auto text-xs text-muted">{r.minutes} min</span>
                  </div>
                  <p className="mt-2 text-sm text-sand"><Rich text={r.task} /></p>
                </li>
              ))}
            </ol>
          </Reveal>
        </Section>

        <Section id="song" eyebrow="Play" title="Song to learn">
          <Reveal className="card relative overflow-hidden p-6 sm:p-8">
            <Music className="absolute -right-6 -top-6 h-40 w-40 text-white/[0.03]" aria-hidden="true" />
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_auto] [&>*]:min-w-0">
              <div>
                <h3 className="font-display text-3xl font-extrabold text-cream">{stage.song.title}</h3>
                <p className="mt-1 text-lg text-amber-brand">{stage.song.artist}</p>
                <p className="mt-4 max-w-2xl text-sand"><Rich text={stage.song.why} /></p>
                {stage.song.tip && <p className="mt-4 flex max-w-2xl gap-2 text-sm text-muted"><Lightbulb size={16} className="mt-0.5 shrink-0 text-gold" /><Rich text={stage.song.tip} /></p>}
                <a className="mt-5 inline-flex text-sm font-semibold text-amber-brand hover:underline" target="_blank" rel="noreferrer"
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${stage.song.title} ${stage.song.artist} guitar lesson`)}`}>
                  Find a lesson for this song on YouTube ↗
                </a>
              </div>
              {stage.song.chords?.some((c) => chords[c]) && (
                <div className="flex flex-wrap justify-center gap-3">
                  {stage.song.chords.filter((c) => chords[c]).slice(0, 6).map((c) => <ChordDiagram key={c} chord={c} size={0.85} />)}
                </div>
              )}
            </div>
          </Reveal>
        </Section>

        <Section id="mistakes" eyebrow="Avoid" title="Common mistakes">
          <ul className="grid gap-3">
            {stage.mistakes.map((m, i) => <Mistake key={i} m={m} />)}
          </ul>
        </Section>

        <Section id="check" eyebrow="Ready to move on?" title="Stage check">
          <p className="-mt-2 mb-6 max-w-2xl text-sand">Answer {stage.quiz.length} questions. Get {Math.ceil(stage.quiz.length * 0.75)} right to unlock Stage {next ? next.stage : '—'}. Then be honest with yourself: can you do the goals above at the target tempos?</p>
          <StageQuiz stage={stage} onPass={() => setCelebrate((c) => c + 1)} />
        </Section>
        </>)}

        {/* Footer nav */}
        <div className="mt-6 grid items-center gap-4 border-t border-white/[0.06] pt-8 sm:grid-cols-3">
          <div>{prev && <Link to={`/stage/${prev.stage}`} className="btn-ghost"><ChevronLeft size={17} /><span className="truncate">Stage {prev.stage}</span></Link>}</div>
          <div className="flex justify-center">
            <motion.button onClick={toggleComplete} whileTap={{ scale: 0.95 }} aria-pressed={!!p.completed}
              className={`inline-flex items-center gap-2.5 rounded-full px-6 py-3 font-semibold transition ${p.completed ? 'bg-moss/15 text-moss ring-1 ring-moss/50' : 'btn-primary'}`}>
              <AnimatedCheck checked={!!p.completed} />
              {p.completed ? 'Completed' : 'Mark as complete'}
            </motion.button>
          </div>
          <div className="flex justify-end">{next && <Link to={`/stage/${next.stage}`} className="btn-ghost"><span className="truncate">Stage {next.stage}: {next.title}</span><ChevronRight size={17} /></Link>}</div>
        </div>
      </div>
    </Page>
  )
}
