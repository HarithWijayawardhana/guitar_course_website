import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Flame, Clock, Trophy, CheckCircle2, Repeat, ThumbsUp, RotateCcw, Activity, Gauge, Plus, Lock } from 'lucide-react'
import PracticeTimer from '../components/PracticeTimer'
import Icon from '../components/Icon'
import { Page, Reveal, staggerParent, staggerChild } from '../components/motion'
import { getStage } from '../lib/content'
import { BADGES } from '../lib/achievements'
import {
  actions, useProgress, streak, bestStreak, totalMinutes, minutesByDay, completedCount, dueReviews, upcomingReviews,
  dayKey, addDays, REVIEW_INTERVALS, currentStage,
} from '../lib/progress'
import { tools } from '../lib/tools'

const fmtMin = (m) => (m >= 60 ? `${Math.floor(m / 60)}h ${Math.round(m % 60)}m` : `${Math.round(m)}m`)

function Stat({ icon: I, label, value, accent }) {
  return (
    <motion.div variants={staggerChild} className="card p-5">
      <I size={20} className={accent} aria-hidden="true" />
      <div className="mt-3 font-display text-3xl font-extrabold text-cream">{value}</div>
      <div className="text-sm text-muted">{label}</div>
    </motion.div>
  )
}

function Heatmap({ s }) {
  const days = minutesByDay(s)
  const goal = s.settings.dailyGoal
  const today = dayKey()
  const weeks = 16
  const start = addDays(today, -(weeks * 7 - 1) - new Date().getDay())
  const cells = Array.from({ length: weeks * 7 + new Date().getDay() + 1 }, (_, k) => addDays(start, k)).filter((d) => d <= today)
  const level = (m) => (!m ? 0 : m < goal / 2 ? 1 : m < goal ? 2 : 3)
  const colors = ['bg-white/[0.05]', 'bg-amber-deep/50', 'bg-amber-brand/80', 'bg-amber-glow']
  return (
    <div>
      <div className="grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto" role="img" aria-label={`Practice calendar for the last ${weeks} weeks`}>
        {cells.map((d, k) => (
          <motion.span key={d} title={`${d}: ${Math.round(days[d] ?? 0)} min`}
            initial={{ opacity: 0, scale: 0.4 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: k * 0.004 }}
            className={`h-3.5 w-3.5 rounded-[4px] ${colors[level(days[d])]} ${d === today ? 'ring-1 ring-cream/60' : ''}`} />
        ))}
      </div>
      <div className="mt-3 flex items-center gap-1.5 text-[11px] text-muted">
        Less {colors.map((c) => <span key={c} className={`h-3 w-3 rounded-[3px] ${c}`} />)} More (goal: {goal} min)
      </div>
    </div>
  )
}

export default function PracticePage() {
  const s = useProgress()
  const due = dueReviews(s)
  const upcoming = upcomingReviews(s)
  const earned = new Set(BADGES.filter((b) => b.test(s)).map((b) => b.id))
  const [manual, setManual] = useState(15)
  const recent = [...s.practice].reverse().slice(0, 8)
  const cur = getStage(currentStage(s))

  return (
    <Page className="container-x py-10">
      <Reveal>
        <p className="eyebrow">Practice</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold sm:text-5xl">Your practice room</h1>
        <p className="mt-3 max-w-2xl text-sand">A little every day beats a lot once a week. Time your sessions, keep your streak, and clear today's reviews before you start something new.</p>
      </Reveal>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <Reveal className="card p-6">
          <h2 className="mb-5 font-display text-xl font-bold">Practice timer</h2>
          <PracticeTimer stage={cur.stage} />
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/[0.06] pt-5 text-sm">
            <span className="text-muted">Daily goal</span>
            {[10, 15, 20, 30, 45].map((g) => (
              <button key={g} onClick={() => actions.setDailyGoal(g)} aria-pressed={s.settings.dailyGoal === g}
                className={`rounded-full px-3 py-1 font-semibold transition ${s.settings.dailyGoal === g ? 'bg-amber-brand text-ink-950' : 'bg-white/[0.06] text-sand hover:bg-white/10'}`}>{g}m</button>
            ))}
          </div>
          <form className="mt-4 flex flex-wrap items-center gap-2 text-sm" onSubmit={(e) => { e.preventDefault(); actions.logPractice(Number(manual), cur.stage) }}>
            <label htmlFor="manual" className="text-muted">Practised without the timer?</label>
            <input id="manual" type="number" min="1" max="600" value={manual} onChange={(e) => setManual(e.target.value)}
              className="w-20 rounded-lg border border-white/10 bg-ink-900 px-2 py-1.5 text-cream" />
            <span className="text-muted">min</span>
            <button className="btn-ghost py-1.5 text-sm"><Plus size={14} />Log it</button>
          </form>
        </Reveal>
        <Reveal delay={0.08} className="card p-6">
          <h2 className="mb-5 font-display text-xl font-bold">Practice calendar</h2>
          <Heatmap s={s} />
          <div className="mt-6 flex gap-2">
            <button className="btn-ghost flex-1 justify-center text-sm" onClick={() => tools.openMetronome()}><Activity size={16} />Metronome</button>
            <button className="btn-ghost flex-1 justify-center text-sm" onClick={tools.openTuner}><Gauge size={16} />Tuner</button>
          </div>
        </Reveal>
      </div>

      <motion.div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4" variants={staggerParent(0.08)} initial="hidden" whileInView="show" viewport={{ once: true }}>
        <Stat icon={Flame} label={`Day streak · best ${bestStreak(s)}`} value={streak(s)} accent="text-ember" />
        <Stat icon={Clock} label="Total practice" value={fmtMin(totalMinutes(s))} accent="text-amber-brand" />
        <Stat icon={CheckCircle2} label="Stages completed" value={completedCount(s)} accent="text-moss" />
        <Stat icon={Trophy} label="Badges earned" value={`${earned.size}/${BADGES.length}`} accent="text-gold" />
      </motion.div>

      {/* Spaced repetition */}
      <section id="reviews" className="scroll-mt-24 pt-16" aria-labelledby="rev-h">
        <Reveal>
          <p className="eyebrow">Spaced review</p>
          <h2 id="rev-h" className="mt-2 font-display text-3xl font-extrabold">Keep old skills alive</h2>
          <p className="mt-2 max-w-2xl text-sand">
            Finished stages come back after {REVIEW_INTERVALS.slice(0, 5).join(', ')} days and so on. Nail it and the gap gets longer. Struggle and it comes back tomorrow.
          </p>
        </Reveal>
        {due.length === 0 ? (
          <Reveal className="card mt-6 p-6 text-sand">
            {Object.keys(s.reviews).length ? 'All caught up. No reviews due today. 🎸' : 'No reviews yet. Complete a stage and it will come back here for review.'}
          </Reveal>
        ) : (
          <motion.ul className="mt-6 grid gap-4 md:grid-cols-2" variants={staggerParent(0.07)} initial="hidden" animate="show">
            {due.map((r) => {
              const st = getStage(r.stage)
              return (
                <motion.li key={r.stage} variants={staggerChild} layout className="card flex flex-col p-5">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-amber-brand">
                    <Repeat size={13} />Stage {st.stage} · box {r.box + 1}
                  </div>
                  <Link to={`/stage/${st.stage}`} className="mt-1 font-display text-lg font-bold text-cream hover:text-amber-glow">{st.title}</Link>
                  <p className="mt-2 flex-1 text-sm text-sand">{st.review}</p>
                  <div className="mt-4 flex gap-2">
                    <button className="btn-primary flex-1 justify-center py-2 text-sm" onClick={() => actions.reviewResult(r.stage, true)}><ThumbsUp size={15} />Nailed it</button>
                    <button className="btn-ghost flex-1 justify-center py-2 text-sm" onClick={() => actions.reviewResult(r.stage, false)}><RotateCcw size={15} />Needs work</button>
                  </div>
                </motion.li>
              )
            })}
          </motion.ul>
        )}
        {upcoming.length > 0 && (
          <p className="mt-4 text-sm text-muted">Coming up: {upcoming.map((u) => `Stage ${u.stage} (${u.due})`).join(' · ')}</p>
        )}
      </section>

      {/* Log */}
      <section className="pt-16" aria-labelledby="log-h">
        <Reveal><h2 id="log-h" className="font-display text-3xl font-extrabold">Practice log</h2></Reveal>
        {recent.length ? (
          <Reveal className="card mt-6 divide-y divide-white/[0.05]">
            {recent.map((p, k) => (
              <div key={k} className="flex items-center gap-4 px-5 py-3 text-sm">
                <span className="w-28 text-muted">{p.date}</span>
                <span className="flex-1 text-sand">{p.stage ? <Link className="hover:text-amber-glow" to={`/stage/${p.stage}`}>Stage {p.stage}: {getStage(p.stage)?.title}</Link> : 'General practice'}</span>
                <span className="font-semibold tabular-nums text-cream">{fmtMin(p.minutes)}</span>
              </div>
            ))}
          </Reveal>
        ) : (
          <Reveal className="card mt-6 p-6 text-sand">Nothing logged yet. Start the timer above, play, then stop it to log your first session.</Reveal>
        )}
      </section>

      {/* Badges */}
      <section id="badges" className="scroll-mt-24 pt-16" aria-labelledby="badge-h">
        <Reveal><h2 id="badge-h" className="font-display text-3xl font-extrabold">Badges</h2></Reveal>
        <motion.ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6" variants={staggerParent(0.04)} initial="hidden" whileInView="show" viewport={{ once: true }}>
          {BADGES.map((b) => {
            const got = earned.has(b.id)
            return (
              <motion.li key={b.id} variants={staggerChild} whileHover={got ? { y: -4, rotate: -1 } : {}}
                className={`card flex flex-col items-center p-5 text-center ${got ? '' : 'opacity-50'}`}>
                <span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${got ? 'bg-gradient-to-br from-amber-glow to-amber-deep text-ink-950 shadow-glow' : 'bg-white/[0.05] text-muted'}`}>
                  {got ? <Icon name={b.icon} size={26} /> : <Lock size={20} aria-hidden="true" />}
                </span>
                <span className="mt-3 font-display text-sm font-bold text-cream">{b.title}</span>
                <span className="mt-1 text-xs text-muted">{got ? b.text : b.hint}</span>
              </motion.li>
            )
          })}
        </motion.ul>
      </section>

      <section className="pt-16 text-sm text-muted">
        <button className="underline-offset-4 hover:text-ember hover:underline"
          onClick={() => window.confirm('Reset all progress, placement, practice log and badges? This cannot be undone.') && actions.reset()}>
          Reset all progress
        </button>
      </section>
    </Page>
  )
}
