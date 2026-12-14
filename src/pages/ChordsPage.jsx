import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Search, Volume2, X } from 'lucide-react'
import ChordDiagram from '../components/diagrams/ChordDiagram'
import { Page, Reveal } from '../components/motion'
import { CHORDS, ROOTS, TYPE_GROUPS } from '../lib/chordLibrary'
import { strumChord } from '../lib/audio'

const pill = (active) =>
  `relative shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${active ? 'text-ink-950' : 'text-sand hover:bg-white/[0.06] hover:text-cream'}`

function Pills({ label, options, value, onChange, layoutId }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1 sm:flex-wrap">
      {options.map(([id, text]) => (
        <button key={id} role="radio" aria-checked={value === id} onClick={() => onChange(id)} className={pill(value === id)}>
          {value === id && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-full bg-amber-brand" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
          <span className="relative">{text}</span>
        </button>
      ))}
    </div>
  )
}

function ChordCard({ chord }) {
  const [i, setI] = useState(0)
  const shape = chord.shapes[i]
  const n = chord.shapes.length
  return (
    <motion.li layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.25 }}
      className="flex flex-col items-center rounded-2xl px-2 pb-4 pt-3 transition hover:bg-white/[0.03]">
      <ChordDiagram key={i} name={chord.name} frets={shape.frets} fingers={shape.fingers} barre={shape.barre} showName={false} />
      <h3 className="mt-1 text-center font-semibold text-cream">{chord.name}</h3>
      <p className="mt-0.5 text-xs tracking-wide text-muted" aria-label={`Notes: ${chord.notes.join(', ')}`}>{chord.notes.join(' · ')}</p>
      <div className="mt-2 flex items-center gap-1 text-xs text-muted">
        {n > 1 && (
          <button className="rounded-full p-1 hover:bg-white/[0.06] hover:text-cream" onClick={() => setI((i - 1 + n) % n)} aria-label={`Previous shape for ${chord.name}`}>
            <ChevronLeft size={14} />
          </button>
        )}
        <span aria-live="polite">{n > 1 ? `Shape ${i + 1} of ${n}` : 'One shape'}</span>
        {n > 1 && (
          <button className="rounded-full p-1 hover:bg-white/[0.06] hover:text-cream" onClick={() => setI((i + 1) % n)} aria-label={`Next shape for ${chord.name}`}>
            <ChevronRight size={14} />
          </button>
        )}
        <button className="ml-1 rounded-full p-1 text-amber-brand hover:bg-white/[0.06]" onClick={() => strumChord(shape.frets)} aria-label={`Play ${chord.name}`}>
          <Volume2 size={14} />
        </button>
      </div>
    </motion.li>
  )
}

/** Loose search: "bbm7", "B flat minor 7", "f#", "sus" all work. */
const norm = (s) =>
  s
    .replace(/M(?=7|9|aj)/g, (m, i, str) => (str.slice(i, i + 3) === 'Maj' ? 'm' : 'maj')) // capital M means major: CM7 = Cmaj7, CmM7 = Cm(maj7)
    .toLowerCase()
    .replace(/♯/g, '#').replace(/♭/g, 'b').replace(/\bsharp\b/g, '#').replace(/\bflat\b/g, 'b')
    .replace(/[\s()/]+/g, '')

export default function ChordsPage() {
  const [params, setParams] = useSearchParams()
  const root = params.get('root') ?? 'all'
  const group = params.get('type') ?? 'all'
  const [q, setQ] = useState('')
  const set = (key, value) => {
    const next = new URLSearchParams(params)
    if (value === 'all') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const list = useMemo(() => {
    const nq = norm(q)
    return CHORDS.filter(
      (c) =>
        (root === 'all' || c.root.id === root) &&
        (group === 'all' || c.type.group === group) &&
        (!nq || norm(c.id).startsWith(nq) || norm(c.symbol).startsWith(nq) || norm(c.name).includes(nq) ||
          (c.type.aliases ?? []).some((a) => norm(c.root.id + a).startsWith(nq) || norm(a) === nq)),
    )
  }, [root, group, q])

  // One root: group by chord family. Several roots: group by root.
  const sections = useMemo(() => {
    const by = root === 'all' ? (c) => c.root.label : (c) => c.type.group
    const out = new Map()
    for (const c of list) out.set(by(c), [...(out.get(by(c)) ?? []), c])
    return [...out]
  }, [list, root])

  return (
    <Page className="container-x pb-16 pt-10">
      <Reveal className="mx-auto max-w-3xl text-center">
        <p className="eyebrow">Chord library</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold sm:text-6xl">Every chord, every key</h1>
        <p className="mt-4 text-lg text-sand">
          {CHORDS.length} chords in all 12 keys. Press a diagram to hear it, and flip through the shapes to find one that suits your hand.
        </p>
      </Reveal>

      <div className="card z-30 mx-auto mt-10 max-w-5xl space-y-3 p-4 backdrop-blur-xl sm:sticky sm:top-20">
        <label className="relative block">
          <span className="sr-only">Search chords</span>
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search: Am7, F#, B flat minor, sus…"
            className="w-full rounded-full border border-white/10 bg-white/[0.04] py-2.5 pl-10 pr-10 text-cream placeholder:text-muted focus:border-amber-brand/60 focus:outline-none focus:ring-2 focus:ring-amber-brand/30" />
          {q && (
            <button onClick={() => setQ('')} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:text-cream" aria-label="Clear search">
              <X size={14} />
            </button>
          )}
        </label>
        <div className="-mx-1 overflow-x-auto px-1">
          <Pills label="Key" layoutId="chord-root" value={root} onChange={(v) => set('root', v)} options={[['all', 'All keys'], ...ROOTS.map((r) => [r.id, r.label])]} />
        </div>
        <div className="-mx-1 overflow-x-auto px-1">
          <Pills label="Chord type" layoutId="chord-type" value={group} onChange={(v) => set('type', v)} options={[['all', 'All types'], ...TYPE_GROUPS.map((g) => [g, g])]} />
        </div>
      </div>

      <p className="mx-auto mt-6 max-w-5xl text-sm text-muted" aria-live="polite">
        {list.length} chord{list.length === 1 ? '' : 's'}
      </p>

      {sections.map(([title, chords]) => (
        <section key={title} className="mx-auto mt-8 max-w-5xl" aria-labelledby={`sec-${title}`}>
          <h2 id={`sec-${title}`} className="border-b border-white/[0.06] pb-2 font-display text-2xl font-bold text-cream">{title}</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-2 gap-y-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            <AnimatePresence initial={false}>
              {chords.map((c) => (
                <ChordCard key={c.id} chord={c} />
              ))}
            </AnimatePresence>
          </ul>
        </section>
      ))}

      {!list.length && (
        <div className="mx-auto mt-10 max-w-md text-center text-sand">
          No chord matches “{q}”. Try a name like <button className="font-semibold text-amber-brand hover:underline" onClick={() => setQ('Am7')}>Am7</button> or{' '}
          <button className="font-semibold text-amber-brand hover:underline" onClick={() => setQ('F#m')}>F#m</button>.
        </div>
      )}
    </Page>
  )
}
