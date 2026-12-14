// Checks every shape in the chord library (src/lib/chordLibrary.js), working out the notes
// from the frets independently: right notes only, root lowest, chord-defining notes present,
// and a sensible fingering (one finger per fret unless barred, index lowest, at most 4 fingers).
// Run: node scripts/check-chords.mjs
import { CHORDS } from '../src/lib/chordLibrary.js'

const OPEN = [40, 45, 50, 55, 59, 64] // MIDI, low E to high e
let problems = 0
let shapes = 0
const fail = (c, s, msg) => {
  problems++
  console.log(`✗ ${c.symbol} [${s.frets.join(' ')}] ${msg}`)
}

for (const c of CHORDS) {
  if (!c.shapes.length) {
    problems++
    console.log(`✗ ${c.symbol}: no shape`)
    continue
  }
  const tones = new Set(c.type.tones.map(([s]) => (c.root.pc + s) % 12))
  for (const s of c.shapes) {
    shapes++
    const sounding = s.frets.map((f, i) => (f < 0 ? null : OPEN[i] + f)).filter((m) => m !== null)
    const pcs = sounding.map((m) => m % 12)
    if (Math.min(...sounding) % 12 !== c.root.pc) fail(c, s, 'lowest note is not the root')
    const wrong = pcs.filter((p) => !tones.has(p))
    if (wrong.length) fail(c, s, `wrong notes ${wrong}`)
    for (const r of c.type.required) if (!pcs.includes((c.root.pc + r) % 12)) fail(c, s, `missing ${r} semitones above root`)
    const fretted = s.frets.map((f, i) => ({ f, i, g: s.fingers[i] })).filter((x) => x.f > 0)
    if (fretted.some((x) => !(x.g >= 1 && x.g <= 4))) fail(c, s, 'fretted note without a finger')
    if (s.frets.some((f, i) => f <= 0 && s.fingers[i])) fail(c, s, 'finger on an open or muted string')
    const byFinger = {}
    for (const x of fretted) (byFinger[x.g] ??= new Set()).add(x.f)
    for (const [g, frets] of Object.entries(byFinger)) if (frets.size > 1) fail(c, s, `finger ${g} on two frets`)
    for (const a of fretted) for (const b of fretted) if (a.g < b.g && a.f > b.f) fail(c, s, `finger ${a.g} above finger ${b.g}`)
    if (s.barre) {
      const covered = [6, 5, 4, 3, 2, 1].filter((n) => n <= s.barre.from && n >= s.barre.to).map((n) => 6 - n)
      if (covered.some((i) => s.frets[i] >= 0 && s.frets[i] < s.barre.fret)) fail(c, s, 'note below the barre')
      if (covered.some((i) => s.frets[i] < 0)) fail(c, s, 'barre across a muted string')
    }
  }
}
console.log(problems ? `${problems} problem(s)` : `OK: ${CHORDS.length} chords, ${shapes} shapes, all notes and fingerings check out`)
process.exit(problems ? 1 : 0)
