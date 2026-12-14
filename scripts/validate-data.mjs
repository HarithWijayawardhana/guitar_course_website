// Checks the content data for mistakes that would break the site or mislead a learner.
// Run: npm run validate
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'))
const stages = read('src/data/stages.json')
const chords = read('src/data/chords.json')
const placement = read('src/data/placement.json')
const errors = []
const err = (where, msg) => errors.push(`${where}: ${msg}`)

function checkDiagram(d, where) {
  if (!d) return
  if (d.type === 'chord') {
    if (d.chord) {
      if (!chords[d.chord]) err(where, `unknown chord key "${d.chord}"`)
    } else if (!Array.isArray(d.frets) || d.frets.length !== 6) err(where, 'custom chord needs 6 frets')
  } else if (d.type === 'tab') {
    if (!Array.isArray(d.lines) || d.lines.length !== 6) err(where, 'tab needs exactly 6 lines')
    else if (new Set(d.lines.map((l) => l.length)).size > 1) err(where, `tab lines have different lengths (${d.lines.map((l) => l.length)})`)
  } else if (d.type === 'fretboard') {
    for (const n of d.notes ?? []) if (n.s < 1 || n.s > 6) err(where, `fretboard string ${n.s} out of range`)
  } else err(where, `unknown diagram type ${d.type}`)
}

const seen = new Set()
stages.forEach((s, i) => {
  const w = `Stage ${s.stage}`
  if (s.stage !== i + 1) err(w, `expected stage ${i + 1}`)
  if (seen.has(s.slug)) err(w, `duplicate slug ${s.slug}`)
  seen.add(s.slug)
  for (const k of ['title', 'slug', 'focus', 'goals', 'theory', 'exercises', 'routine', 'song', 'mistakes', 'quiz', 'review'])
    if (!s[k]) err(w, `missing ${k}`)
  if (!s.videos?.length) err(w, 'no videos')
  for (const v of s.videos ?? []) if (!/^[A-Za-z0-9_-]{11}$/.test(v.youtubeId)) err(w, `bad video id ${v.youtubeId}`)
  const sum = (s.routine ?? []).reduce((a, r) => a + r.minutes, 0)
  if (sum !== s.dailyMinutes) err(w, `routine sums to ${sum}, dailyMinutes is ${s.dailyMinutes}`)
  ;(s.quiz ?? []).forEach((q, j) => {
    if (!(q.answer >= 0 && q.answer < q.options.length)) err(w, `quiz ${j + 1} answer out of range`)
  })
  if ((s.quiz ?? []).length < 3) err(w, 'quiz needs at least 3 questions')
  ;(s.theory ?? []).forEach((t, j) => (t.diagrams ?? []).forEach((d) => checkDiagram(d, `${w} theory ${j + 1}`)))
  ;(s.exercises ?? []).forEach((e, j) => checkDiagram(e.diagram, `${w} exercise ${j + 1}`))
  for (const c of s.song?.chords ?? []) if (!chords[c]) err(w, `song chord "${c}" not in chords.json (shown as text only)`)
})

let last = 0
for (const q of placement.questions) {
  if (q.scored === false) continue
  if (q.stage < last) err(`placement ${q.id}`, 'questions must be ordered by stage')
  last = q.stage
  if (!stages.some((s) => s.stage === q.stage)) err(`placement ${q.id}`, `stage ${q.stage} does not exist`)
  if (!q.options.some((o) => o.correct || o.pass)) err(`placement ${q.id}`, 'no passing option')
  if (q.chord && !chords[q.chord]) err(`placement ${q.id}`, `unknown chord ${q.chord}`)
  if (q.audio?.chord && !chords[q.audio.chord]) err(`placement ${q.id}`, `unknown audio chord ${q.audio.chord}`)
}

if (errors.length) {
  console.error(errors.join('\n'))
  console.error(`\n${errors.length} problem(s)`)
  process.exit(1)
}
console.log(`OK: ${stages.length} stages, ${placement.questions.length} placement questions`)
