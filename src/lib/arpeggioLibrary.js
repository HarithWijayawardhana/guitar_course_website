/**
 * Arpeggios: every chord type in the chord library (except power chords) in all 12 keys,
 * each in five positions that cover the neck (the CAGED shapes).
 *
 * A position is a five-fret box anchored on a root note on the 6th, 5th, 4th, 3rd or 2nd string,
 * one fret below the root so the index finger sits on it. Every chord tone inside the box is shown,
 * and each pitch only once. `scripts/check-arpeggios.mjs` checks every position.
 */
import { ROOTS, TYPES, TYPE_GROUPS, spell } from './chordLibrary.js'

export const OPEN_MIDI = [40, 45, 50, 55, 59, 64] // low E to high e
const MAJOR = [0, 2, 4, 5, 7, 9, 11]
/** The CAGED shape named after the open chord whose root sits on that string at the low end of the box. */
const SHAPE_BY_STRING = { 6: 'E', 5: 'A', 4: 'D', 3: 'G', 2: 'C' }
const ORDINAL = { 6: '6th', 5: '5th', 4: '4th', 3: '3rd', 2: '2nd' }

export const ARP_TYPES = TYPES.filter((t) => t.id !== '5')
export const ARP_GROUPS = TYPE_GROUPS.filter((g) => ARP_TYPES.some((t) => t.group === g))

/** Interval name of a chord tone: R, ♭3, 5, ♭♭7, 9… */
export function intervalLabel(semi, degree, type) {
  if (semi === 0) return 'R'
  const nine = degree === 1 && (type.tones.some(([, d]) => d === 6) || type.id.includes('9'))
  const acc = semi - MAJOR[degree]
  const sign = acc === 0 ? '' : acc > 0 ? '♯'.repeat(acc) : '♭'.repeat(-acc)
  return sign + (nine ? 9 : degree + 1)
}

function positionsFor(root, type) {
  const names = spell(root, type)
  const tone = new Map(
    type.tones.map(([semi, degree], k) => [(root.pc + semi) % 12, { semi, interval: intervalLabel(semi, degree, type), name: names[k] }]),
  )
  return [6, 5, 4, 3, 2]
    .map((string) => {
      const f = (root.pc - (OPEN_MIDI[6 - string] % 12) + 12) % 12
      const start = Math.max(0, f - 1)
      const end = f + 3
      const notes = []
      const seen = new Set()
      for (let s = 6; s >= 1; s--) {
        for (let fret = start; fret <= end; fret++) {
          const midi = OPEN_MIDI[6 - s] + fret
          const t = tone.get(midi % 12)
          if (!t || seen.has(midi)) continue
          seen.add(midi)
          notes.push({ s, f: fret, midi, interval: t.interval, name: t.name, root: t.semi === 0 })
        }
      }
      notes.sort((a, b) => a.midi - b.midi)
      return { start, end, shape: SHAPE_BY_STRING[string], rootString: string, label: `Root on the ${ORDINAL[string]} string`, notes }
    })
    .sort((a, b) => a.start - b.start)
}

const nameOf = (root, type) => (type.short ? `${root.label}${type.symbol}` : `${root.label} ${type.name}`)

/** Every arpeggio: { id, root, type, symbol, name, notes, formula, positions } */
export const ARPEGGIOS = ROOTS.flatMap((root) =>
  ARP_TYPES.map((type) => ({
    id: `${root.id}${type.id === 'maj' ? '' : type.id === 'min' ? 'm' : type.id}`,
    root,
    type,
    symbol: `${root.label}${type.symbol}`,
    name: nameOf(root, type),
    notes: spell(root, type),
    formula: type.tones.map(([semi, degree]) => intervalLabel(semi, degree, type)),
    positions: positionsFor(root, type),
  })),
)
