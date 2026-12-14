// Musical sanity check: every labelled dot on a fretboard diagram must match its label,
// either as a note name (A, C#, Bb) or as an interval from the diagram's root (R, b3, 5, b7, 9…).
// Run: node scripts/check-theory.mjs
import fs from 'node:fs'
const stages = JSON.parse(fs.readFileSync(new URL('../src/data/stages.json', import.meta.url)))
const OPEN = { 6: 4, 5: 9, 4: 2, 3: 7, 2: 11, 1: 4 } // pitch classes E A D G B E
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const IV = { R: 0, '1': 0, b2: 1, '2': 2, '#2': 3, b3: 3, '3': 4, '4': 5, '#4': 6, b5: 6, '5': 7, '#5': 8, b6: 8, '6': 9, bb7: 9, b7: 10, '7': 11, '8': 0, b9: 1, '9': 2, '#9': 3, '11': 5, '#11': 6, b13: 8, '13': 9 }
const pc = (s, f) => (OPEN[s] + f) % 12
const noteName = (l) => {
  const m = /^([A-G])(#|b)?$/.exec(l)
  return m ? (NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12 : null
}
let problems = 0
const walk = (d, where) => {
  if (d?.type !== 'fretboard') return
  const roots = d.notes.filter((n) => n.root)
  const rootPcs = new Set(roots.map((n) => pc(n.s, n.f)))
  if (rootPcs.size > 1) { console.log(`${where} "${d.title}": roots disagree`); problems++ }
  const r = roots.length ? pc(roots[0].s, roots[0].f) : null
  for (const n of d.notes) {
    if (!n.l) continue
    const l = String(n.l)
    const asNote = noteName(l)
    const actual = pc(n.s, n.f)
    if (asNote !== null) {
      if (asNote !== actual) { console.log(`${where} "${d.title}": s${n.s} f${n.f} labelled ${l}`); problems++ }
    } else if (l in IV && r !== null) {
      if ((actual - r + 12) % 12 !== IV[l]) { console.log(`${where} "${d.title}": s${n.s} f${n.f} labelled ${l}, is ${(actual - r + 12) % 12} semitones from root`); problems++ }
    }
  }
}
for (const s of stages) {
  s.theory.forEach((t, i) => (t.diagrams ?? []).forEach((d) => walk(d, `Stage ${s.stage} theory ${i + 1}`)))
  s.exercises.forEach((e, i) => walk(e.diagram, `Stage ${s.stage} exercise ${i + 1}`))
}
console.log(problems ? `${problems} problem(s)` : 'All fretboard labels are musically consistent.')
