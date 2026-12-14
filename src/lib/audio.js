/**
 * Small Web Audio toolkit: a shared AudioContext, a Karplus-Strong plucked-string
 * synth for chords and notes, and a click generator for the metronome.
 */

let ctx = null

export function getAudioContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

/** True once the user has interacted and audio can play without a gesture. */
export const audioReady = () => !!ctx && ctx.state === 'running'

// Standard tuning, low E (6th) to high e (1st), as MIDI numbers.
export const OPEN_STRINGS_MIDI = [40, 45, 50, 55, 59, 64]
export const midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12)

const bufferCache = new Map()

/** Karplus-Strong plucked string, rendered into an AudioBuffer (cached per pitch). */
function pluckBuffer(ac, freq, seconds = 2.6) {
  const key = `${Math.round(freq * 100)}:${seconds}`
  if (bufferCache.has(key)) return bufferCache.get(key)
  const sr = ac.sampleRate
  const len = Math.floor(sr * seconds)
  const buffer = ac.createBuffer(1, len, sr)
  const out = buffer.getChannelData(0)
  const period = Math.max(2, Math.round(sr / freq))
  const ring = new Float32Array(period)
  // Slightly low-passed noise burst gives a warmer pick attack.
  let prev = 0
  for (let i = 0; i < period; i++) {
    const n = Math.random() * 2 - 1
    prev = prev * 0.5 + n * 0.5
    ring[i] = prev
  }
  const decay = 0.996 - Math.min(0.006, freq / 120000)
  let idx = 0
  for (let i = 0; i < len; i++) {
    const next = (idx + 1) % period
    const v = ring[idx]
    ring[idx] = decay * 0.5 * (v + ring[next])
    out[i] = v
    idx = next
  }
  bufferCache.set(key, buffer)
  return buffer
}

function playBuffer(ac, buffer, when, gain = 0.35) {
  const src = ac.createBufferSource()
  src.buffer = buffer
  const g = ac.createGain()
  g.gain.setValueAtTime(gain, when)
  g.gain.exponentialRampToValueAtTime(0.0001, when + buffer.duration)
  const tone = ac.createBiquadFilter()
  tone.type = 'lowpass'
  tone.frequency.value = 4200
  src.connect(tone).connect(g).connect(ac.destination)
  src.start(when)
  return src
}

export function playNote(midi, { delay = 0, gain = 0.4 } = {}) {
  const ac = getAudioContext()
  if (!ac) return
  playBuffer(ac, pluckBuffer(ac, midiToFreq(midi)), ac.currentTime + 0.02 + delay, gain)
}

/**
 * Strum a chord given as frets low-E→high-e (-1 = muted).
 * direction 'down' plays low→high; 'up' plays high→low; 'arp' spreads the notes out.
 */
export function strumChord(frets, { direction = 'down', spread = 0.028, gain = 0.28 } = {}) {
  const ac = getAudioContext()
  if (!ac || !frets) return
  const notes = frets
    .map((f, i) => (f < 0 ? null : OPEN_STRINGS_MIDI[i] + f))
    .filter((m) => m !== null)
  const ordered = direction === 'up' ? [...notes].reverse() : notes
  const step = direction === 'arp' ? 0.22 : spread
  const t0 = ac.currentTime + 0.03
  ordered.forEach((m, i) => playBuffer(ac, pluckBuffer(ac, midiToFreq(m)), t0 + i * step, gain))
}

/** Schedule a metronome click at an exact AudioContext time. */
export function scheduleClick(ac, when, accent = false) {
  const osc = ac.createOscillator()
  const g = ac.createGain()
  osc.type = 'square'
  osc.frequency.value = accent ? 1760 : 1100
  g.gain.setValueAtTime(0.0001, when)
  g.gain.exponentialRampToValueAtTime(accent ? 0.5 : 0.3, when + 0.002)
  g.gain.exponentialRampToValueAtTime(0.0001, when + 0.05)
  const f = ac.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = accent ? 1800 : 1200
  osc.connect(f).connect(g).connect(ac.destination)
  osc.start(when)
  osc.stop(when + 0.06)
}
