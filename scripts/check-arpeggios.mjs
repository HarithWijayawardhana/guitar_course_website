// Checks every arpeggio position (src/lib/arpeggioLibrary.js), working out each note's pitch
// from string and fret independently: only chord tones, every chord tone present, the labels
// match the pitch, no pitch twice, and every note inside the position's five-fret box.
// Run: node scripts/check-arpeggios.mjs
import { ARPEGGIOS } from '../src/lib/arpeggioLibrary.js'

const OPEN = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 }
const LETTER_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const pcOfName = (n) => (LETTER_PC[n[0]] + [...n.slice(1)].reduce((a, c) => a + (c === '♯' ? 1 : c === '♭' ? -1 : 0), 0) + 24) % 12

let problems = 0
let positions = 0
const fail = (a, p, msg) => {
  problems++
  console.log(`✗ ${a.symbol} position at fret ${p?.start}: ${msg}`)
}

for (const a of ARPEGGIOS) {
  if (a.positions.length !== 5) fail(a, null, `${a.positions.length} positions, expected 5`)
  const tones = new Map(a.type.tones.map(([s], k) => [(a.root.pc + s) % 12, a.formula[k]]))
  if (new Set(a.positions.map((p) => p.shape)).size !== 5) fail(a, null, 'repeated CAGED shape')
  for (const p of a.positions) {
    positions++
    if (p.end - p.start > 4 || p.start < 0 || p.end > 15) fail(a, p, `box ${p.start}-${p.end}`)
    const midis = p.notes.map((n) => OPEN[n.s] + n.f)
    if (new Set(midis).size !== midis.length) fail(a, p, 'same pitch twice')
    for (const n of p.notes) {
      const pc = (OPEN[n.s] + n.f) % 12
      if (n.f < p.start || n.f > p.end) fail(a, p, `note at fret ${n.f} outside the box`)
      if (!tones.has(pc)) fail(a, p, `wrong note on string ${n.s} fret ${n.f}`)
      else if (tones.get(pc) !== n.interval) fail(a, p, `label ${n.interval} should be ${tones.get(pc)}`)
      if (pcOfName(n.name) !== pc) fail(a, p, `name ${n.name} is wrong on string ${n.s} fret ${n.f}`)
      if (n.midi !== OPEN[n.s] + n.f) fail(a, p, 'midi mismatch')
      if (n.root !== (pc === a.root.pc)) fail(a, p, 'root flag wrong')
    }
    for (const pc of tones.keys()) if (!p.notes.some((n) => (OPEN[n.s] + n.f) % 12 === pc)) fail(a, p, `missing ${tones.get(pc)}`)
    if (p.notes.filter((n) => n.root).length < 2) fail(a, p, 'fewer than two roots')
  }
}
console.log(problems ? `${problems} problem(s)` : `OK: ${ARPEGGIOS.length} arpeggios, ${positions} positions, all notes check out`)
process.exit(problems ? 1 : 0)
