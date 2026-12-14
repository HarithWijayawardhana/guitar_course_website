/**
 * The full chord library: 12 roots x 16 chord types.
 *
 * Each chord gets every playable shape we know, best first:
 *   1. the hand-made open shapes in data/chords.json (where one exists for that chord),
 *   2. movable shapes with the root on the 6th string (E-shape) or the 5th string (A-shape),
 *      placed at the lowest fret that works.
 * `scripts/check-chords.mjs` checks every shape's notes against the chord formula.
 */
import chordData from '../data/chords.json' with { type: 'json' }

export const ROOTS = [
  { id: 'C', label: 'C', pc: 0 },
  { id: 'C#', label: 'C♯', pc: 1 },
  { id: 'D', label: 'D', pc: 2 },
  { id: 'Eb', label: 'E♭', pc: 3 },
  { id: 'E', label: 'E', pc: 4 },
  { id: 'F', label: 'F', pc: 5 },
  { id: 'F#', label: 'F♯', pc: 6 },
  { id: 'G', label: 'G', pc: 7 },
  { id: 'Ab', label: 'A♭', pc: 8 },
  { id: 'A', label: 'A', pc: 9 },
  { id: 'Bb', label: 'B♭', pc: 10 },
  { id: 'B', label: 'B', pc: 11 },
]

/**
 * Chord types. `tones`: [semitones, scale degree (0 = 1st ... 6 = 7th)].
 * `required`: semitones a shape must contain (the root is always required and must be lowest).
 */
export const TYPES = [
  { id: 'maj', symbol: '', name: 'major', group: 'Major & minor', tones: [[0, 0], [4, 2], [7, 4]], required: [4] },
  { id: 'min', symbol: 'm', name: 'minor', group: 'Major & minor', tones: [[0, 0], [3, 2], [7, 4]], required: [3] },
  { id: '7', symbol: '7', name: '7', short: true, group: 'Sevenths', tones: [[0, 0], [4, 2], [7, 4], [10, 6]], required: [4, 10] },
  { id: 'maj7', symbol: 'maj7', name: 'major 7', group: 'Sevenths', tones: [[0, 0], [4, 2], [7, 4], [11, 6]], required: [4, 11] },
  { id: 'm7', symbol: 'm7', name: 'minor 7', group: 'Sevenths', tones: [[0, 0], [3, 2], [7, 4], [10, 6]], required: [3, 10] },
  { id: 'mmaj7', symbol: 'm(maj7)', name: 'minor major 7', group: 'Sevenths', tones: [[0, 0], [3, 2], [7, 4], [11, 6]], required: [3, 11], aliases: ['mmaj7', 'minmaj7', 'm/maj7'] },
  { id: '7sus4', symbol: '7sus4', name: '7sus4', short: true, group: 'Sevenths', tones: [[0, 0], [5, 3], [7, 4], [10, 6]], required: [5, 10] },
  { id: '7b5', symbol: '7♭5', name: '7 flat 5', short: true, group: 'Sevenths', tones: [[0, 0], [4, 2], [6, 4], [10, 6]], required: [4, 6, 10] },
  { id: '7#5', symbol: '7♯5', name: '7 sharp 5', short: true, group: 'Sevenths', tones: [[0, 0], [4, 2], [8, 4], [10, 6]], required: [4, 8, 10], aliases: ['aug7', '+7'] },
  { id: 'maj7b5', symbol: 'maj7♭5', name: 'major 7 flat 5', group: 'Sevenths', tones: [[0, 0], [4, 2], [6, 4], [11, 6]], required: [4, 6, 11] },
  { id: 'maj7#5', symbol: 'maj7♯5', name: 'major 7 sharp 5', group: 'Sevenths', tones: [[0, 0], [4, 2], [8, 4], [11, 6]], required: [4, 8, 11], aliases: ['augmaj7', '+maj7'] },
  { id: 'sus2', symbol: 'sus2', name: 'sus2', group: 'Sus & add', tones: [[0, 0], [2, 1], [7, 4]], required: [2, 7] },
  { id: 'sus4', symbol: 'sus4', name: 'sus4', group: 'Sus & add', tones: [[0, 0], [5, 3], [7, 4]], required: [5, 7] },
  { id: 'add9', symbol: 'add9', name: 'add9', group: 'Sus & add', tones: [[0, 0], [2, 1], [4, 2], [7, 4]], required: [2, 4] },
  { id: '6', symbol: '6', name: '6', short: true, group: 'Sixths & ninths', tones: [[0, 0], [4, 2], [7, 4], [9, 5]], required: [4, 9] },
  { id: 'm6', symbol: 'm6', name: 'minor 6', group: 'Sixths & ninths', tones: [[0, 0], [3, 2], [7, 4], [9, 5]], required: [3, 9] },
  { id: '9', symbol: '9', name: '9', short: true, group: 'Sixths & ninths', tones: [[0, 0], [2, 1], [4, 2], [7, 4], [10, 6]], required: [2, 4, 10] },
  { id: '5', symbol: '5', name: '5 (power chord)', short: true, group: 'Power chords', tones: [[0, 0], [7, 4]], required: [7] },
  { id: 'dim', symbol: 'dim', name: 'diminished', group: 'Diminished & augmented', tones: [[0, 0], [3, 2], [6, 4]], required: [3, 6] },
  { id: 'dim7', symbol: 'dim7', name: 'diminished 7', group: 'Sevenths', tones: [[0, 0], [3, 2], [6, 4], [9, 6]], required: [3, 6, 9] },
  { id: 'm7b5', symbol: 'm7♭5', name: 'minor 7 flat 5', group: 'Sevenths', aliases: ['half-diminished', 'ø'], tones: [[0, 0], [3, 2], [6, 4], [10, 6]], required: [3, 6, 10] },
  { id: 'aug', symbol: 'aug', name: 'augmented', group: 'Diminished & augmented', tones: [[0, 0], [4, 2], [8, 4]], required: [4, 8] },
]
export const TYPE_GROUPS = [...new Set(TYPES.map((t) => t.group))]

/** Open-string pitch classes, low E to high e. */
const OPEN_PC = [4, 9, 2, 7, 11, 4]
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
const LETTER_PC = [0, 2, 4, 5, 7, 9, 11]

/** Spell the chord's notes correctly (E♭ G♭ B♭, not D♯ F♯ A♯). */
export function spell(root, type) {
  const rootLetter = LETTERS.indexOf(root.id[0])
  return type.tones.map(([semi, degree]) => {
    const letter = (rootLetter + degree) % 7
    const target = (root.pc + semi) % 12
    let acc = (target - LETTER_PC[letter] + 12) % 12
    if (acc > 6) acc -= 12
    const sign = acc === 0 ? '' : acc > 0 ? '♯'.repeat(acc) : acc === -1 ? '♭' : '♭♭'
    return LETTERS[letter] + sign
  })
}

/*
 * Movable shapes, relative to the root's fret r on the 6th (E) or 5th (A) string.
 * f: fret offsets (null = muted), g: fingers, b: barre [fret offset, from string, to string],
 * min: lowest r the shape fits at.
 */
const T = (f, g, b, min = 0) => ({ f, g, b, min })
const X = null
const SHAPES = {
  E: {
    maj: T([0, 2, 2, 1, 0, 0], [1, 3, 4, 2, 1, 1], [0, 6, 1]),
    min: T([0, 2, 2, 0, 0, 0], [1, 3, 4, 1, 1, 1], [0, 6, 1]),
    7: T([0, 2, 0, 1, 0, 0], [1, 3, 1, 2, 1, 1], [0, 6, 1]),
    maj7: T([0, X, 1, 1, 0, X], [1, 0, 3, 4, 2, 0]),
    m7: T([0, 2, 0, 0, 0, 0], [1, 3, 1, 1, 1, 1], [0, 6, 1]),
    sus4: T([0, 2, 2, 2, 0, 0], [1, 2, 3, 4, 1, 1], [0, 6, 1]),
    6: T([0, X, -1, 1, 0, X], [2, 0, 1, 4, 3, 0], null, 1),
    m6: T([0, X, -1, 0, 0, X], [2, 0, 1, 3, 4, 0], null, 1),
    9: T([0, X, 0, 1, 0, 2], [2, 0, 1, 3, 1, 4], [0, 4, 2]),
    5: T([0, 2, 2, X, X, X], [1, 3, 4, 0, 0, 0]),
    dim7: T([0, X, -1, 0, -1, X], [2, 0, 1, 3, 1, 0], null, 1),
    m7b5: T([0, X, 0, 0, -1, X], [2, 0, 3, 4, 1, 0], null, 1),
    aug: T([0, X, 2, 1, 1, X], [1, 0, 4, 2, 3, 0]),
    mmaj7: T([0, 2, 1, 0, 0, 0], [1, 3, 2, 1, 1, 1], [0, 6, 1]),
    '7sus4': T([0, 2, 0, 2, 0, 0], [1, 3, 1, 4, 1, 1], [0, 6, 1]),
    '7b5': T([0, X, 0, 1, -1, X], [2, 0, 3, 4, 1, 0], null, 1),
    '7#5': T([0, X, 0, 1, 1, X], [1, 0, 2, 3, 4, 0]),
    maj7b5: T([0, X, 1, 1, -1, X], [2, 0, 3, 4, 1, 0], null, 1),
    'maj7#5': T([0, X, 1, 1, 1, X], [1, 0, 2, 3, 4, 0]),
  },
  A: {
    maj: T([X, 0, 2, 2, 2, 0], [0, 1, 2, 3, 4, 1], [0, 5, 1]),
    min: T([X, 0, 2, 2, 1, 0], [0, 1, 3, 4, 2, 1], [0, 5, 1]),
    7: T([X, 0, 2, 0, 2, 0], [0, 1, 3, 1, 4, 1], [0, 5, 1]),
    maj7: T([X, 0, 2, 1, 2, 0], [0, 1, 3, 2, 4, 1], [0, 5, 1]),
    m7: T([X, 0, 2, 0, 1, 0], [0, 1, 3, 1, 2, 1], [0, 5, 1]),
    sus2: T([X, 0, 2, 2, 0, 0], [0, 1, 3, 4, 1, 1], [0, 5, 1]),
    sus4: T([X, 0, 2, 2, 3, 0], [0, 1, 2, 3, 4, 1], [0, 5, 1]),
    add9: T([X, 0, 2, 4, 2, X], [0, 1, 2, 4, 3, 0]),
    6: T([X, 0, 2, 2, 2, 2], [0, 1, 3, 3, 3, 3], [2, 4, 1]),
    m6: T([X, 0, -2, -1, -2, 0], [0, 3, 1, 2, 1, 4], [-2, 4, 2], 2),
    9: T([X, 0, -1, 0, 0, 0], [0, 2, 1, 3, 3, 3], [0, 3, 1], 1),
    5: T([X, 0, 2, 2, X, X], [0, 1, 3, 4, 0, 0]),
    dim: T([X, 0, 1, 2, 1, X], [0, 1, 2, 4, 3, 0]),
    dim7: T([X, 0, 1, -1, 1, X], [0, 2, 3, 1, 4, 0], null, 1),
    m7b5: T([X, 0, 1, 0, 1, X], [0, 1, 3, 2, 4, 0]),
    aug: T([X, 0, -1, -2, -2, X], [0, 3, 2, 1, 1, 0], [-2, 3, 2], 2),
    mmaj7: T([X, 0, 2, 1, 1, 0], [0, 1, 4, 2, 3, 1], [0, 5, 1]),
    '7sus4': T([X, 0, 2, 0, 3, 0], [0, 1, 3, 1, 4, 1], [0, 5, 1]),
    '7b5': T([X, 0, 1, 0, 2, X], [0, 1, 3, 2, 4, 0]),
    '7#5': T([X, 0, X, 0, 2, 1], [0, 1, 0, 2, 4, 3]),
    maj7b5: T([X, 0, 1, 1, 2, X], [0, 1, 2, 3, 4, 0]),
    'maj7#5': T([X, 0, -1, -2, -3, X], [0, 4, 3, 2, 1, 0], null, 3),
  },
}

/** Place a movable shape with its root at fret r. At r = 0 it becomes an open chord. */
function place(shape, r) {
  const frets = shape.f.map((o) => (o === null ? -1 : r + o))
  let fingers = [...shape.g]
  let barre = shape.b ? { fret: r + shape.b[0], from: shape.b[1], to: shape.b[2] } : undefined
  // Low on the neck some notes land on open strings: they need no finger (and no barre).
  fingers = frets.map((f, i) => (f > 0 ? fingers[i] : 0))
  if (barre && barre.fret <= 0) barre = undefined
  if (r === 0) {
    // Open position: with the index finger freed, the other fingers move down one.
    const shift = fingers.some((g) => g === 1) ? 0 : 1
    fingers = fingers.map((g) => (g > 0 ? g - shift : 0))
  }
  return { frets, fingers, barre }
}

/** Pitch classes sounded by a shape, low to high. */
export const shapePcs = (frets) => frets.map((f, i) => (f < 0 ? null : (OPEN_PC[i] + f) % 12)).filter((p) => p !== null)

/** Whether a shape really plays this chord: right notes only, root lowest, required notes present, playable. */
export function shapeMatches(shape, root, type) {
  const pcs = shapePcs(shape.frets)
  if (pcs.length < 2 || pcs[0] !== root.pc) return false
  const allowed = new Set(type.tones.map(([s]) => (root.pc + s) % 12))
  if (!pcs.every((p) => allowed.has(p))) return false
  if (!type.required.every((s) => pcs.includes((root.pc + s) % 12))) return false
  const fretted = shape.frets.filter((f) => f > 0)
  if (fretted.length && Math.max(...fretted) - Math.min(...fretted) > 4) return false
  return true
}

/** Hand-made open shapes from chords.json, keyed by "root|type". */
const CURATED = {}
const SUFFIX_TO_TYPE = Object.fromEntries(TYPES.map((t) => [t.symbol.replace('♭', 'b'), t.id]))
for (const [key, c] of Object.entries(chordData)) {
  if (key === '_doc' || !c.frets) continue
  const m = key.match(/^([A-G][#b]?)(.*)$/)
  const typeId = m && SUFFIX_TO_TYPE[m[2]]
  const root = m && ROOTS.find((r) => r.id === m[1] || (r.pc === pcOf(m[1])))
  if (!typeId || !root) continue
  ;(CURATED[`${root.id}|${typeId}`] ??= []).push({ frets: c.frets, fingers: c.fingers, barre: c.barre })
}
function pcOf(name) {
  const base = LETTER_PC[LETTERS.indexOf(name[0])]
  return (base + (name[1] === '#' ? 1 : name[1] === 'b' ? -1 : 0) + 12) % 12
}

const keyOf = (s) => s.frets.join(',')

function shapesFor(root, type) {
  const out = []
  const seen = new Set()
  const add = (s) => {
    if (!seen.has(keyOf(s)) && shapeMatches(s, root, type)) {
      seen.add(keyOf(s))
      out.push(s)
    }
  }
  for (const s of CURATED[`${root.id}|${type.id}`] ?? []) add(s)
  const movable = []
  for (const [string, open] of [['E', 4], ['A', 9]]) {
    const shape = SHAPES[string][type.id]
    if (!shape) continue
    for (const r of [(root.pc - open + 12) % 12, ((root.pc - open + 12) % 12) + 12]) {
      if (r < shape.min) continue
      const placed = place(shape, r)
      if (Math.max(...placed.frets) <= 15) movable.push(placed)
    }
  }
  // Lowest position first.
  const pos = (s) => Math.min(...s.frets.filter((f) => f > 0).concat(99))
  movable.sort((a, b) => pos(a) - pos(b))
  movable.forEach(add)
  return out
}

const nameOf = (root, type) => (type.short ? `${root.label}${type.symbol}` : `${root.label} ${type.name}`)

/** Every chord: { id, root, type, symbol, name, notes, shapes } */
export const CHORDS = ROOTS.flatMap((root) =>
  TYPES.map((type) => ({
    id: `${root.id}${type.id === 'maj' ? '' : type.id === 'min' ? 'm' : type.id}`,
    root,
    type,
    symbol: `${root.label}${type.symbol}`,
    name: nameOf(root, type),
    notes: spell(root, type),
    shapes: shapesFor(root, type),
  })),
)

/** Loose search: "bbm7", "B flat minor 7", "f#", "sus" all work. */
export const norm = (s) =>
  s
    .replace(/M(?=7|9|aj)/g, (m, i, str) => (str.slice(i, i + 3) === 'Maj' ? 'm' : 'maj')) // capital M means major: CM7 = Cmaj7, CmM7 = Cm(maj7)
    .toLowerCase()
    .replace(/♯/g, '#').replace(/♭/g, 'b').replace(/\bsharp\b/g, '#').replace(/\bflat\b/g, 'b')
    .replace(/[\s()/]+/g, '')

/** Whether a chord-like item ({ id, symbol, name, root, type }) matches a query already passed through norm(). */
export const matchesQuery = (c, nq) =>
  !nq || norm(c.id).startsWith(nq) || norm(c.symbol).startsWith(nq) || norm(c.name).includes(nq) ||
  (c.type.aliases ?? []).some((a) => norm(c.root.id + a).startsWith(nq) || norm(a) === nq)
