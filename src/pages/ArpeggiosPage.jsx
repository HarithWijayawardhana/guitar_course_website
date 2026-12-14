import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Play, Search, Square, X } from 'lucide-react'
import Fretboard from '../components/diagrams/Fretboard'
import { Page, Reveal } from '../components/motion'
import { ROOTS, norm, matchesQuery } from '../lib/chordLibrary'
import { ARPEGGIOS, ARP_GROUPS } from '../lib/arpeggioLibrary'
import { playNote } from '../lib/audio'

const pill = (active) =>
  `relative shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${active ? 'text-ink-950' : 'text-sand hover:bg-white/[0.06] hover:text-cream'}`

function Pills({ label, options, value, onChange, layoutId, small = false }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1 sm:flex-wrap">
      {options.map(([id, text, title]) => (
        <button key={id} role="radio" aria-checked={value === id} title={title} onClick={() => onChange(id)}
          className={small ? `${pill(value === id)} !px-3 !py-1 !text-xs` : pill(value === id)}>
          {value === id && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-full bg-amber-brand" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
          <span className="relative">{text}</span>
        </button>
      ))}
    </div>
  )
}

const STEP = 0.24 // seconds between notes

function ArpeggioCard({ arp, labels }) {
  const [i, setI] = useState(0)
  const [active, setActive] = useState(null)
  const timers = useRef([])
  const pos = arp.positions[i]
  const notes = pos.notes.map((n) => ({ ...n, l: labels === 'notes' ? n.name : n.interval }))

  const stop = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setActive(null)
  }
  useEffect(() => stop, [])
  useEffect(stop, [i])

  const play = () => {
    if (active) return stop()
    // Up from the lowest note to the highest, then back down.
    const seq = [...pos.notes, ...pos.notes.slice(0, -1).reverse()]
    seq.forEach((n, k) => {
      playNote(n.midi, { delay: k * STEP, gain: 0.38 })
      timers.current.push(setTimeout(() => setActive(`${n.s}-${n.f}`), k * STEP * 1000 + 40))
    })
    timers.current.push(setTimeout(() => setActive(null), seq.length * STEP * 1000 + 200))
  }

  return (
    <li className="card flex flex-col p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold text-cream">{arp.name}</h3>
          <p className="mt-0.5 text-sm text-sand">
            <span className="font-semibold text-amber-glow">{arp.formula.join(' ')}</span>
            <span className="mx-2 text-muted">·</span>
            {arp.notes.join(' ')}
          </p>
        </div>
        <button onClick={play} aria-label={active ? `Stop ${arp.name} arpeggio` : `Play ${arp.name} arpeggio, position ${i + 1}`}
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-amber-brand px-3.5 py-1.5 text-sm font-semibold text-ink-950 transition hover:bg-amber-glow">
          {active ? <Square size={13} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
          {active ? 'Stop' : 'Play'}
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <Pills small label={`${arp.name} position`} layoutId={`pos-${arp.id}`} value={i} onChange={setI}
          options={arp.positions.map((p, k) => [k, `${k + 1} · ${p.shape}`, `${p.shape} shape, frets ${p.start}–${p.end}`])} />
      </div>
      <p className="mt-2 text-xs text-muted">
        {pos.shape} shape · {pos.label} · frets {pos.start}–{pos.end}
      </p>
      <div className="mt-2">
        <Fretboard key={`${arp.id}-${i}`} startFret={pos.start} fretCount={pos.end - Math.max(1, pos.start) + 1} notes={notes} active={active} />
      </div>
    </li>
  )
}

export default function ArpeggiosPage() {
  const [params, setParams] = useSearchParams()
  const root = params.get('root') ?? 'C'
  const group = params.get('type') ?? 'all'
  const labels = params.get('show') ?? 'intervals'
  const [q, setQ] = useState('')
  const set = (key, value, fallback) => {
    const next = new URLSearchParams(params)
    if (value === fallback) next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const nq = norm(q)
  // A search looks through every key; otherwise show the chosen key.
  const list = useMemo(
    () => ARPEGGIOS.filter((a) => (nq ? matchesQuery(a, nq) : a.root.id === root) && (group === 'all' || a.type.group === group)),
    [root, group, nq],
  )
  const sections = useMemo(() => {
    const by = nq ? (a) => a.root.label : (a) => a.type.group
    const out = new Map()
    for (const a of list) out.set(by(a), [...(out.get(by(a)) ?? []), a])
    return [...out]
  }, [list, nq])

  return (
    <Page className="container-x pb-16 pt-10">
      <Reveal className="mx-auto max-w-3xl text-center">
        <p className="eyebrow">Arpeggio library</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold sm:text-6xl">Arpeggios across the neck</h1>
        <p className="mt-4 text-lg text-sand">
          {ARPEGGIOS.length} arpeggios in all 12 keys, each in five positions (the CAGED shapes) so you can play it anywhere on the neck.
          Press play to hear it up and down, or tap any note.
        </p>
      </Reveal>

      <div className="card z-30 mx-auto mt-10 max-w-5xl space-y-3 p-4 backdrop-blur-xl sm:sticky sm:top-20">
        <label className="relative block">
          <span className="sr-only">Search arpeggios</span>
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search all keys: Am7, Cmaj7, F# minor, dim7…"
            className="w-full rounded-full border border-white/10 bg-white/[0.04] py-2.5 pl-10 pr-10 text-cream placeholder:text-muted focus:border-amber-brand/60 focus:outline-none focus:ring-2 focus:ring-amber-brand/30" />
          {q && (
            <button onClick={() => setQ('')} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:text-cream" aria-label="Clear search">
              <X size={14} />
            </button>
          )}
        </label>
        <div className={`-mx-1 overflow-x-auto px-1 transition ${nq ? 'pointer-events-none opacity-40' : ''}`} aria-disabled={!!nq}>
          <Pills label="Key" layoutId="arp-root" value={root} onChange={(v) => set('root', v, 'C')} options={ROOTS.map((r) => [r.id, r.label])} />
        </div>
        <div className="-mx-1 overflow-x-auto px-1">
          <Pills label="Arpeggio type" layoutId="arp-type" value={group} onChange={(v) => set('type', v, 'all')} options={[['all', 'All types'], ...ARP_GROUPS.map((g) => [g, g])]} />
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
          <Pills small label="Label notes with" layoutId="arp-labels" value={labels} onChange={(v) => set('show', v, 'intervals')}
            options={[['intervals', 'Intervals'], ['notes', 'Note names']]} />
          <span className="flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded-full bg-amber-brand" aria-hidden="true" /> root</span>
          <span>High e string on top, like tab</span>
        </div>
      </div>

      <p className="mx-auto mt-6 max-w-5xl text-sm text-muted" aria-live="polite">
        {list.length} arpeggio{list.length === 1 ? '' : 's'}{nq ? ' in all keys' : ` in ${ROOTS.find((r) => r.id === root)?.label ?? root}`}
      </p>

      {sections.map(([title, arps]) => (
        <section key={title} className="mx-auto mt-8 max-w-5xl" aria-labelledby={`sec-${title}`}>
          <h2 id={`sec-${title}`} className="border-b border-white/[0.06] pb-2 font-display text-2xl font-bold text-cream">{title}</h2>
          <ul className="mt-4 grid gap-4 lg:grid-cols-2">
            {arps.map((a) => (
              <ArpeggioCard key={a.id} arp={a} labels={labels} />
            ))}
          </ul>
        </section>
      ))}

      {!list.length && (
        <div className="mx-auto mt-10 max-w-md text-center text-sand">
          No arpeggio matches “{q}”. Try <button className="font-semibold text-amber-brand hover:underline" onClick={() => setQ('Am7')}>Am7</button> or{' '}
          <button className="font-semibold text-amber-brand hover:underline" onClick={() => setQ('Cmaj7')}>Cmaj7</button>.
        </div>
      )}
    </Page>
  )
}
