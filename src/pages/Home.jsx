import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Compass, PlayCircle } from 'lucide-react'
import Hero from '../components/Hero'
import Icon from '../components/Icon'
import StageCard from '../components/StageCard'
import RoadmapPreview from '../components/RoadmapPreview'
import ChordDiagram from '../components/diagrams/ChordDiagram'
import ProgressBar from '../components/ProgressBar'
import { Page, Reveal, staggerParent, staggerChild } from '../components/motion'
import { site, stages, getStage, TOTAL_STAGES } from '../lib/content'
import { useProgress, currentStage, overallProgress, stageStatus } from '../lib/progress'
import { tools } from '../lib/tools'

const WHY = [
  ['Early wins, not drills', 'Most people who quit do it in the first few months, usually before they can play a song they love. Here your first full song comes at Stage 9, and every stage after that has one.'],
  ['Sore fingers are expected', 'Chord changes and the F barre are where beginners stall. They get their own stages, timed One-Minute Changes and easier steps on the way to the full barre.'],
  ['Theory when the music needs it', 'Each idea arrives when the next song or solo needs it: fretboard notes just before barre chords, the major scale just before keys, triads just before CAGED.'],
  ['Practice that sticks', 'Short daily routines, a fixed metronome target, and spaced reviews of older skills. Learning research says mixing old skills into new practice makes them last.'],
]

export default function Home() {
  const s = useProgress()
  const cur = getStage(currentStage(s))
  const prog = overallProgress(s)
  const started = !!s.placement || Object.keys(s.stages).length > 0
  const preview = stages.slice(Math.max(0, cur.stage - 2), Math.max(0, cur.stage - 2) + 6)

  return (
    <Page>
      <Hero />

      {started && (
        <section className="container-x relative z-10 -mt-10">
          <Reveal className="card flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
            <div className="flex-1">
              <p className="eyebrow">Welcome back</p>
              <h2 className="mt-1 font-display text-2xl font-bold">Stage {cur.stage}: {cur.title}</h2>
              <ProgressBar value={prog.percent} className="mt-4 max-w-md" label="Course progress" />
              <p className="mt-2 text-sm text-muted">Stage {cur.stage} of {TOTAL_STAGES} · {prog.percent}% of the path done</p>
            </div>
            <Link to={`/stage/${cur.stage}`} className="btn-primary px-6 py-3.5"><PlayCircle size={18} />Continue</Link>
          </Reveal>
        </section>
      )}

      {/* How it works */}
      <section className="container-x py-24" aria-labelledby="how">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">How it works</p>
          <h2 id="how" className="mt-3 font-display text-4xl font-extrabold sm:text-5xl">One path, no levels, no guesswork</h2>
          <p className="mt-4 text-lg text-sand">Every stage builds on the one before it, so you always know what to practise next.</p>
        </Reveal>
        <motion.ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4" variants={staggerParent(0.12)} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }}>
          {site.howItWorks.map((h, i) => (
            <motion.li key={h.title} variants={staggerChild} className="card group relative overflow-hidden p-6 transition duration-300 hover:-translate-y-1 hover:shadow-glow">
              <span className="absolute -right-3 -top-6 font-display text-[7rem] font-extrabold leading-none text-white/[0.03]">{i + 1}</span>
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-brand/12 text-amber-brand transition group-hover:scale-110 group-hover:bg-amber-brand group-hover:text-ink-950">
                <Icon name={h.icon} size={24} />
              </span>
              <h3 className="mt-5 font-display text-xl font-bold">{h.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{h.text}</p>
            </motion.li>
          ))}
        </motion.ol>
      </section>

      {/* Roadmap preview */}
      <section className="relative py-20" aria-labelledby="road">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-ink-900/70 to-transparent" />
        <div className="container-x">
          <Reveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="eyebrow">The path</p>
              <h2 id="road" className="mt-3 font-display text-4xl font-extrabold sm:text-5xl">From your first chord to your own sound</h2>
              <p className="mt-4 text-sand">Posture and tuning, open chords and strumming, barre chords, the pentatonic and the blues, the CAGED system, modes, advanced picking, jazz and neo-soul harmony, then writing, recording and playing for people.</p>
            </div>
            <Link to="/path" className="btn-ghost shrink-0">View all {TOTAL_STAGES} stages <ArrowRight size={17} /></Link>
          </Reveal>
          <Reveal delay={0.1} className="mt-10"><RoadmapPreview /></Reveal>

          <motion.div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" variants={staggerParent(0.09)} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }}>
            {preview.map((st) => (
              <motion.div key={st.stage} variants={staggerChild}><StageCard stage={st} status={stageStatus(s, st.stage)} /></motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Why people quit */}
      <section className="container-x py-24" aria-labelledby="why">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <p className="eyebrow">Built around why people quit</p>
            <h2 id="why" className="mt-3 font-display text-4xl font-extrabold sm:text-5xl">Fender says <span className="text-gradient">90%</span> of new players give up in their first year.</h2>
            <p className="mt-5 text-lg text-sand">The usual reasons: progress feels slow, fingers hurt, and nobody tells you what to practise next. Fretpath was designed around each one.</p>
            <div className="relative mt-8 overflow-hidden rounded-2xl">
              <img src={site.secondaryImage.src} alt={site.secondaryImage.alt} loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 to-transparent" />
            </div>
          </Reveal>
          <motion.ul className="grid gap-4" variants={staggerParent(0.1)} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }}>
            {WHY.map(([t, d]) => (
              <motion.li key={t} variants={staggerChild} className="card p-6">
                <h3 className="font-display text-lg font-bold text-cream">{t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{d}</p>
              </motion.li>
            ))}
          </motion.ul>
        </div>
      </section>

      {/* Tools */}
      <section className="container-x py-12" aria-labelledby="tools">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Everything in one place</p>
          <h2 id="tools" className="mt-3 font-display text-4xl font-extrabold sm:text-5xl">The tools come with you</h2>
        </Reveal>
        <div className="mt-12 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          <Reveal className="card flex flex-col items-center justify-center gap-6 p-8">
            <p className="text-sm text-muted">Chord diagrams are animated and playable. Press one.</p>
            <div className="flex flex-wrap justify-center gap-4">
              {['G', 'C', 'D', 'Em'].map((c) => <ChordDiagram key={c} chord={c} />)}
            </div>
          </Reveal>
          <motion.div className="grid gap-4 sm:grid-cols-2" variants={staggerParent(0.08)} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }}>
            {site.features.map((f) => {
              const action = f.icon === 'Gauge' ? tools.openTuner : f.icon === 'Activity' ? () => tools.openMetronome() : null
              const Inner = (
                <>
                  <Icon name={f.icon} size={22} className="text-amber-brand" />
                  <h3 className="mt-3 font-display font-bold text-cream">{f.title}</h3>
                  <p className="mt-1 text-sm text-muted">{f.text}</p>
                </>
              )
              return (
                <motion.div key={f.title} variants={staggerChild}>
                  {action ? (
                    <button type="button" onClick={action} className="card h-full w-full p-5 text-left transition hover:-translate-y-1 hover:shadow-glow">{Inner}<span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-amber-brand">Open <ArrowRight size={12} /></span></button>
                  ) : (
                    <div className="card h-full p-5">{Inner}</div>
                  )}
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-x pt-24">
        <Reveal className="relative overflow-hidden rounded-3xl border border-amber-brand/25 p-10 text-center sm:p-16">
          <div className="wood-grain absolute inset-0 -z-10 opacity-60" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-ink-950/70 via-ink-900/60 to-amber-deep/30" />
          <h2 className="font-display text-4xl font-extrabold sm:text-5xl">Where should you start?</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-sand">About 20 questions. Skill checks, theory, and listening. It stops as soon as it finds your level.</p>
          <Link to="/placement" className="btn-primary mt-8 px-7 py-4 text-base"><Compass size={19} />Take the Placement Quiz</Link>
        </Reveal>
      </section>
    </Page>
  )
}
