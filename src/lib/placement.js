/**
 * Placement questionnaire scoring.
 *
 * Every question in data/placement.json carries a `stage`: the stage that teaches the
 * skill or knowledge the question checks. Questions are ordered by that stage, from
 * easiest to hardest. Each answer is reduced to PASS or FAIL:
 *   - multiple choice: the option flagged `"correct": true` passes;
 *   - skill / experience: options flagged `"pass": true` pass ("Not yet" / "Not sure" fail).
 *
 * Adaptive stop: the quiz ends as soon as the learner fails `STOP_AFTER_FAILS` (2)
 * questions in a row. There is no point asking about sweep picking to someone who
 * just told us they can't play a barre chord.
 *
 * Starting stage:
 *   - If the quiz stopped on a failing streak, start at the stage of the FIRST question
 *     in that streak: it is the earliest thing the learner can't yet do.
 *   - If the learner got through every question, start at the stage after the hardest
 *     stage the questionnaire checks.
 *   - A single failed last answer (no streak, quiz ran out) also sets the start there.
 *
 * Known stages: every stage before the start. They're marked "Known" on the roadmap and
 * stay open for review.
 *
 * Review stages: the stages of any isolated misses before the start (a fail that was
 * followed by a pass), plus the stage right before the start as a warm-up. These are
 * suggested, not required.
 */

export const STOP_AFTER_FAILS = 2

/** Profile questions (scored: false) are asked but never pass, fail or stop the quiz. */
export const isScored = (q) => q.scored !== false

export function isPass(question, optionIndex) {
  const opt = question.options[optionIndex]
  if (!opt) return false
  return !!(opt.correct || opt.pass)
}

/** Given answers so far, should the quiz stop? */
export function shouldStop(results) {
  let streak = 0
  for (let i = results.length - 1; i >= 0 && !results[i].pass; i--) streak++
  return streak >= STOP_AFTER_FAILS
}

/**
 * @param {Array<{id, stage, pass}>} results answers in the order asked
 * @param {Array} questions all questions (to know the hardest stage checked)
 * @param {number} totalStages number of stages in the course
 */
export function scorePlacement(results, questions, totalStages, profile = {}) {
  const maxChecked = Math.max(...questions.filter(isScored).map((q) => q.stage))

  // Find the trailing run of failures.
  let firstFailOfTail = -1
  for (let i = results.length - 1; i >= 0 && !results[i].pass; i--) firstFailOfTail = i

  let startStage
  if (firstFailOfTail >= 0) {
    startStage = results[firstFailOfTail].stage
  } else {
    startStage = Math.min(maxChecked + 1, totalStages)
  }
  startStage = Math.max(1, startStage)

  const knownStages = []
  for (let n = 1; n < startStage; n++) knownStages.push(n)

  const review = new Set()
  results.forEach((r, i) => {
    if (!r.pass && (firstFailOfTail < 0 || i < firstFailOfTail) && r.stage < startStage) review.add(r.stage)
  })
  if (startStage > 1) review.add(startStage - 1)

  const passed = results.filter((r) => r.pass).length
  return {
    startStage,
    knownStages,
    reviewStages: [...review].sort((a, b) => a - b),
    answered: results.length,
    passed,
    stoppedEarly: shouldStop(results) && results.length < questions.filter(isScored).length,
    answers: results,
    profile,
  }
}
