import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { Compass, ArrowLeft, ArrowRight, Volume2, Play, RotateCcw, Map, Headphones, Brain, Hand, ClipboardList } from 'lucide-react'
import { Page, ease } from '../components/motion'
import ProgressBar from '../components/ProgressBar'
import ChordDiagram from '../components/diagrams/ChordDiagram'
import Fretboard from '../components/diagrams/Fretboard'
import Tab from '../components/diagrams/Tab'
import Confetti from '../components/Confetti'
import { placement, chords, getStage, TOTAL_STAGES, stages } from '../lib/content'
import { isPass, isScored, shouldStop, scorePlacement } from '../lib/placement'
import { actions, useProgress } from '../lib/progress'
import { strumChord, playNote } from '../lib/audio'

const TYPE_META = {
  experience: { label: 'About you', Icon: ClipboardList },
  skill: { label: 'Skill check', Icon: Hand },
  knowledge: { label: 'Knowledge check', Icon: Brain },
  audio: { label: 'Listening', Icon: Headphones },
}

function playAudio(a) {
  if (a.kind === 'chord') strumChord(chords[a.chord].frets, { direction: a.direction ?? 'down', spread: 0.035 })
  if (a.kind === 'interval') {
    playNote(a.root, { gain: 0.5 })
    playNote(a.root + a.semitones, { delay: 0.75, gain: 0.5 })
  }
}

function AudioPrompt({ audio }) {
  const [plays, setPlays] = useState(0)
  const play = () => {
    playAudio(audio)
    setPlays((p) => p + 1)
  }
  return (
    <div className="flex flex-col items-center gap-4">
      <motion.button type="button" onClick={play} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
        className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-amber-glow to-amber-deep text-ink-950 shadow-glow"
        aria-label={plays ? 'Play the sound again' : 'Play the sound'}>
        {plays === 0 && <span className="animate-pulse-ring absolute inset-0 rounded-full bg-amber-brand/50" aria-hidden="true" />}
        {plays ? <Volume2 size={34} /> : <Play size={34} fill="currentColor" className="ml-1" />}
      </motion.button>
      <div className="flex h-8 items-end gap-1" aria-hidden="true">
        {Array.from({ length: 18 }, (_, i) => (
          <motion.span key={`${plays}-${i}`} className="w-1.5 rounded-full bg-amber-brand/70"
            initial={{ height: 4 }} animate={plays ? { height: [4, 8 + ((i * 37) % 24), 4] } : { height: 4 }}
            transition={{ duration: 1.2, delay: i * 0.03, ease: 'easeOut' }} />
        ))}
      </div>
      <p className="text-sm text-muted">{plays ? 'Replay as often as you like.' : 'Press play (turn your sound on).'}</p>
    </div>
  )
}

function Counter({ to }) {
  const mv = useMotionValue(0)
  const rounded = useTransform(mv, (v) => Math.round(v))
  const [val, setVal] = useState(0)
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return setVal(to)
    const c = animate(mv, to, { duration: 1.8, ease: [0.16, 1, 0.3, 1], delay: 0.5 })
    const un = rounded.on('change', setVal)
    return () => {
      c.stop()
      un()
    }
  }, [to, mv, rounded])
  return <span className="tabular-nums">{val}</span>
}

/** Six strings that strum across when the result is revealed. */
function StrumReveal() {
  return (
    <svg viewBox="0 0 300 90" className="mx-auto h-16 w-72" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <motion.path key={i} stroke="#E8C36A" strokeWidth={0.8 + (5 - i) * 0.35} fill="none" strokeLinecap="round"
          initial={{ d: `M0 ${10 + i * 14} Q150 ${10 + i * 14} 300 ${10 + i * 14}` }}
          animate={{ d: [0, 7, -5, 3, -1.5, 0].map((a) => `M0 ${10 + i * 14} Q150 ${10 + i * 14 + a} 300 ${10 + i * 14}`) }}
          transition={{ duration: 1.1, delay: 0.25 + i * 0.05, ease: 'easeOut' }} />
      ))}
    </svg>
  )
}

function Result({ result, onRetake }) {
  const start = getStage(result.startStage)
  const exp = result.profile?.['exp-time']
  const reading = result.profile?.['exp-reading']
  const [fire, setFire] = useState(0)
  useEffect(() => {
    setFire(1)
    // A celebratory strum of the G chord.
    const t = setTimeout(() => strumChord(chords.G.frets, { spread: 0.03, gain: 0.22 }), 300)
    return () => clearTimeout(t)
  }, [])
  const known = new Set(result.knownStages)
  const review = new Set(result.reviewStages)

  return (
    <motion.div key="result" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease }} className="mx-auto max-w-3xl text-center">
      <Confetti fire={fire} />
      <StrumReveal />
      <p className="eyebrow mt-4">Your starting stage</p>
      <div className="mt-2 font-display text-[7rem] font-extrabold leading-none text-gradient sm:text-[9rem]">
        <Counter to={result.startStage} />
      </div>
      <motion.h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.6 }}>
        Start at Stage {start.stage}: {start.title}
      </motion.h1>
      <motion.p className="mx-auto mt-4 max-w-xl text-sand" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.9 }}>
        {result.startStage === 1
          ? exp === 'none'
            ? "Welcome! You're starting at the very beginning, which is the best place to be. Stage 1 takes about a week."
            : 'Starting at Stage 1 makes sure nothing basic trips you up later. Stages you already know will go quickly.'
          : `You answered ${result.passed} of ${result.answered} checks. ${result.knownStages.length} earlier stages are marked Known. They stay open if you want a refresher.`}
        {reading === 'notation' && ' Since you read notation but not tab, give Stage 4 (reading tab) a quick look.'}
      </motion.p>

      {/* mini roadmap */}
      <motion.div className="card mx-auto mt-8 p-5 text-left" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.1 }}>
        <div className="flex flex-wrap gap-1.5" role="img" aria-label={`Roadmap: stages 1 to ${result.startStage - 1} known, starting at ${result.startStage}`}>
          {stages.map((st, i) => (
            <motion.span key={st.stage} title={`Stage ${st.stage}: ${st.title}`}
              initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 2.2 + i * 0.02 }}
              className={`flex h-7 w-7 items-center justify-center rounded-md text-[11px] font-bold
                ${st.stage === result.startStage ? 'bg-amber-brand text-ink-950 ring-2 ring-amber-glow ring-offset-2 ring-offset-ink-850' : review.has(st.stage) ? 'bg-ember/25 text-ember' : known.has(st.stage) ? 'bg-gold/20 text-gold' : 'bg-white/[0.05] text-muted'}`}>
              {st.stage}
            </motion.span>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-gold/30" />Known (skipped)</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-ember/40" />Suggested review</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-amber-brand" />Start here</span>
        </div>
        {result.reviewStages.length > 0 && (
          <div className="mt-5 border-t border-white/[0.06] pt-4">
            <p className="text-sm font-semibold text-cream">Suggested reviews</p>
            <p className="mb-3 text-xs text-muted">These go into your review queue on the Practice page.</p>
            <ul className="flex flex-wrap gap-2">
              {result.reviewStages.map((n) => (
                <li key={n}><Link to={`/stage/${n}`} className="inline-block rounded-full border border-ember/30 px-3 py-1.5 text-sm text-sand hover:border-ember hover:text-cream">Stage {n}: {getStage(n).title}</Link></li>
              ))}
            </ul>
          </div>
        )}
      </motion.div>

      <motion.div className="mt-8 flex flex-wrap justify-center gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.4 }}>
        <Link to={`/stage/${start.stage}`} className="btn-primary px-7 py-4 text-base">Start Here <ArrowRight size={18} /></Link>
        <Link to="/path" className="btn-ghost px-6 py-4"><Map size={17} />See my path</Link>
        <button onClick={onRetake} className="btn-ghost px-6 py-4"><RotateCcw size={16} />Retake</button>
      </motion.div>
    </motion.div>
  )
}

export default function PlacementPage() {
  const s = useProgress()
  const questions = placement.questions
  const [phase, setPhase] = useState(s.placement ? 'done' : 'intro')
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const [log, setLog] = useState([]) // [{ qIndex, option }]
  const [picked, setPicked] = useState(null)
  const [result, setResult] = useState(s.placement)
  const q = questions[i]

  const restart = () => {
    setI(0)
    setLog([])
    setPicked(null)
    setDir(1)
    setPhase('quiz')
  }

  const finish = (entries) => {
    const results = entries.filter((e) => isScored(questions[e.qIndex])).map((e) => {
      const qq = questions[e.qIndex]
      return { id: qq.id, stage: qq.stage, pass: isPass(qq, e.option) }
    })
    const profile = Object.fromEntries(entries.filter((e) => !isScored(questions[e.qIndex])).map((e) => [questions[e.qIndex].id, questions[e.qIndex].options[e.option].value]))
    const r = scorePlacement(results, questions, TOTAL_STAGES, profile)
    actions.setPlacement(r)
    setResult(r)
    setPhase('done')
    window.scrollTo({ top: 0 })
  }

  const choose = (option) => {
    if (picked !== null) return
    setPicked(option)
    setTimeout(() => {
      const entries = [...log, { qIndex: i, option }]
      setLog(entries)
      setPicked(null)
      const scored = entries.filter((e) => isScored(questions[e.qIndex])).map((e) => ({ pass: isPass(questions[e.qIndex], e.option) }))
      if (shouldStop(scored) || i === questions.length - 1) return finish(entries)
      setDir(1)
      setI(i + 1)
    }, 380)
  }

  const back = () => {
    if (!log.length) return
    setDir(-1)
    setI(log[log.length - 1].qIndex)
    setLog(log.slice(0, -1))
  }

  // Keyboard: number keys pick an option.
  useEffect(() => {
    if (phase !== 'quiz') return
    const onKey = (e) => {
      const n = Number(e.key)
      if (n >= 1 && n <= q.options.length) choose(n - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const recentFails = (() => {
    let c = 0
    for (let k = log.length - 1; k >= 0; k--) {
      const qq = questions[log[k].qIndex]
      if (!isScored(qq)) continue
      if (isPass(qq, log[k].option)) break
      c++
    }
    return c
  })()

  return (
    <Page className="container-x min-h-[80vh] py-12">
      <AnimatePresence mode="wait" custom={dir}>
        {phase === 'intro' && (
          <motion.div key="intro" className="mx-auto max-w-2xl text-center" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <motion.div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-glow to-amber-deep text-ink-950 shadow-glow"
              initial={{ rotate: -20, scale: 0.6 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }}>
              <Compass size={38} />
            </motion.div>
            <h1 className="mt-6 font-display text-4xl font-extrabold sm:text-5xl">Find your starting stage</h1>
            <p className="mt-4 text-lg text-sand">Up to {questions.length} quick questions, from first-week basics to jazz harmony. There are skill checks, theory questions and listening questions. The quiz <strong className="text-cream">stops as soon as you miss two in a row</strong>, so it never drags.</p>
            <ul className="mx-auto mt-8 grid max-w-lg gap-3 text-left sm:grid-cols-2">
              {Object.values(TYPE_META).map(({ label, Icon: I }) => (
                <li key={label} className="card flex items-center gap-3 p-4 text-sm text-sand"><I size={18} className="text-amber-brand" />{label}</li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-muted">Be honest. "Not sure" is a perfectly good answer, and it puts you where you'll learn the most.</p>
            <button className="btn-primary mt-8 px-8 py-4 text-base" onClick={restart}>Start the quiz <ArrowRight size={18} /></button>
          </motion.div>
        )}

        {phase === 'quiz' && (
          <motion.div key="quiz" className="mx-auto max-w-2xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="mb-8">
              <div className="mb-2 flex items-center justify-between text-sm text-muted">
                <button onClick={back} disabled={!log.length} className="flex items-center gap-1 rounded-full px-2 py-1 hover:text-cream disabled:opacity-30"><ArrowLeft size={15} />Back</button>
                <span>Question {i + 1} of {questions.length}</span>
              </div>
              <ProgressBar value={((i) / questions.length) * 100} label="Quiz progress" />
              {recentFails === 1 && <p className="mt-2 text-xs text-muted">One more miss and we'll have found your level.</p>}
            </div>

            <AnimatePresence mode="wait" custom={dir}>
              <motion.div
                key={q.id}
                custom={dir}
                variants={{
                  enter: (d) => ({ x: d * 80, opacity: 0 }),
                  center: { x: 0, opacity: 1 },
                  exit: (d) => ({ x: d * -80, opacity: 0 }),
                }}
                initial="enter" animate="center" exit="exit"
                transition={{ duration: 0.35, ease }}
              >
                {(() => {
                  const meta = TYPE_META[q.type]
                  return (
                    <p className="eyebrow flex items-center gap-2"><meta.Icon size={14} />{meta.label}{isScored(q) && <span className="text-muted">· Stage {q.stage}</span>}</p>
                  )
                })()}
                <h2 className="mt-3 font-display text-2xl font-bold leading-snug text-cream sm:text-3xl" id="qprompt">{q.prompt}</h2>

                {(q.chord || q.tab || q.fretboard || q.audio) && (
                  <div className="card mt-6 flex justify-center p-6">
                    {q.chord && <ChordDiagram chord={q.chord} showName={false} playable={false} size={1.2} />}
                    {q.tab && <Tab lines={q.tab} />}
                    {q.fretboard && <Fretboard {...q.fretboard} title={undefined} />}
                    {q.audio && <AudioPrompt audio={q.audio} />}
                  </div>
                )}

                <div className="mt-6 grid gap-2.5" role="radiogroup" aria-labelledby="qprompt">
                  {q.options.map((o, k) => (
                    <motion.button key={k} type="button" role="radio" aria-checked={picked === k} onClick={() => choose(k)}
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + k * 0.05 }}
                      whileHover={{ x: 4 }}
                      className={`flex items-center gap-4 rounded-2xl border px-5 py-4 text-left transition
                        ${picked === k ? 'border-amber-brand bg-amber-brand/15 text-cream shadow-glow' : 'border-white/[0.07] bg-white/[0.02] text-sand hover:border-amber-brand/40 hover:bg-white/[0.04]'}`}>
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-xs font-bold text-muted">{k + 1}</span>
                      <span className="font-medium">{o.label}</span>
                    </motion.button>
                  ))}
                </div>
                <p className="mt-4 text-center text-xs text-muted">Tip: press 1–{q.options.length} on your keyboard.</p>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}

        {phase === 'done' && result && <Result key="done" result={result} onRetake={restart} />}
      </AnimatePresence>
      <p className="sr-only" aria-live="polite">{phase === 'quiz' ? `Question ${i + 1}: ${q.prompt}` : ''}</p>
    </Page>
  )
}
