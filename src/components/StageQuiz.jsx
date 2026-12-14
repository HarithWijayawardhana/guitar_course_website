import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, XCircle, RotateCcw, Unlock } from 'lucide-react'
import { actions, getStageProgress, useProgress } from '../lib/progress'
import Rich from './Rich'

export const passMark = (n) => Math.ceil(n * 0.75)

/** "Ready to move on?" check. Passing (75%+) unlocks the next stage. */
export default function StageQuiz({ stage, onPass }) {
  const s = useProgress()
  const prev = getStageProgress(s, stage.stage)
  const qs = stage.quiz ?? []
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const score = qs.filter((q, i) => answers[i] === q.answer).length
  const need = passMark(qs.length)
  const passed = submitted && score >= need
  const allAnswered = qs.every((_, i) => answers[i] !== undefined)

  const submit = () => {
    setSubmitted(true)
    if (score >= need) {
      actions.passQuiz(stage.stage, score / qs.length)
      onPass?.()
    }
  }
  const retry = () => {
    setAnswers({})
    setSubmitted(false)
  }

  return (
    <div>
      {prev.quizPassed && !submitted && (
        <p className="mb-5 flex items-center gap-2 rounded-xl bg-moss/10 px-4 py-3 text-sm text-moss"><CheckCircle2 size={16} />You've passed this check before ({Math.round((prev.quizScore ?? 1) * 100)}%). Feel free to retake it.</p>
      )}
      <ol className="space-y-6">
        {qs.map((q, i) => (
          <li key={i} className="card p-5">
            <fieldset>
              <legend className="font-display text-lg font-bold text-cream"><span className="mr-2 text-amber-brand">{i + 1}.</span>{q.question}</legend>
              <div className="mt-4 grid gap-2">
                {q.options.map((o, j) => {
                  const chosen = answers[i] === j
                  const right = submitted && j === q.answer
                  const wrong = submitted && chosen && j !== q.answer
                  return (
                    <label key={j}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition
                        ${right ? 'border-moss/60 bg-moss/10 text-cream' : wrong ? 'border-ember/60 bg-ember/10 text-cream' : chosen ? 'border-amber-brand bg-amber-brand/10 text-cream' : 'border-white/[0.07] bg-white/[0.02] text-sand hover:border-white/20'}
                        ${submitted ? 'cursor-default' : ''}`}>
                      <input type="radio" name={`q${stage.stage}-${i}`} className="sr-only" disabled={submitted} checked={chosen}
                        onChange={() => setAnswers((a) => ({ ...a, [i]: j }))} />
                      <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${chosen ? 'border-amber-brand' : 'border-ink-500'}`} aria-hidden="true">
                        {chosen && <motion.span layoutId={`dot-${i}`} className="h-2.5 w-2.5 rounded-full bg-amber-brand" />}
                      </span>
                      <span className="flex-1">{o}</span>
                      {right && <CheckCircle2 size={18} className="text-moss" aria-label="Correct answer" />}
                      {wrong && <XCircle size={18} className="text-ember" aria-label="Your answer, incorrect" />}
                    </label>
                  )
                })}
              </div>
              <AnimatePresence>
                {submitted && q.explain && (
                  <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 text-sm text-muted">
                    <Rich text={q.explain} />
                  </motion.p>
                )}
              </AnimatePresence>
            </fieldset>
          </li>
        ))}
      </ol>

      <div className="mt-6 flex flex-wrap items-center gap-4" aria-live="polite">
        {!submitted ? (
          <button className="btn-primary" disabled={!allAnswered} onClick={submit}>Check my answers</button>
        ) : (
          <>
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              className={`flex items-center gap-2 rounded-xl px-4 py-3 font-semibold ${passed ? 'bg-moss/15 text-moss' : 'bg-ember/15 text-ember'}`}>
              {passed ? <Unlock size={18} /> : <XCircle size={18} />}
              {score} / {qs.length} · {passed ? 'Passed! The next stage is unlocked.' : `You need ${need} to pass. Review the theory and try again.`}
            </motion.div>
            {!passed && <button className="btn-ghost" onClick={retry}><RotateCcw size={16} />Try again</button>}
          </>
        )}
      </div>
    </div>
  )
}
