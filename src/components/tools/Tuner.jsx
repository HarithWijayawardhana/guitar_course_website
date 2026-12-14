import { useEffect, useRef, useState } from 'react'
import { motion, useSpring, useTransform } from 'framer-motion'
import { Mic, MicOff } from 'lucide-react'
import { getAudioContext, playNote, OPEN_STRINGS_MIDI, midiToFreq } from '../../lib/audio'

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const STRING_LABELS = ['E', 'A', 'D', 'G', 'B', 'e']

/** Autocorrelation pitch detector (good for monophonic guitar notes, 70–1000 Hz). */
function detectPitch(buf, sr) {
  let rms = 0
  for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i]
  rms = Math.sqrt(rms / buf.length)
  if (rms < 0.012) return null
  const size = buf.length
  const minLag = Math.floor(sr / 1000)
  const maxLag = Math.floor(sr / 70)
  let best = -1
  let bestCorr = 0
  const corr = new Float32Array(maxLag + 2)
  for (let lag = minLag; lag <= maxLag + 1; lag++) {
    let sum = 0
    for (let i = 0; i < size - lag; i++) sum += buf[i] * buf[i + lag]
    corr[lag] = sum
  }
  // Take the first strong peak (avoids octave errors from later, equal peaks).
  let max = 0
  for (let lag = minLag; lag <= maxLag; lag++) max = Math.max(max, corr[lag])
  for (let lag = minLag + 1; lag <= maxLag; lag++) {
    if (corr[lag] > 0.9 * max && corr[lag] >= corr[lag - 1] && corr[lag] >= corr[lag + 1]) {
      best = lag
      bestCorr = corr[lag]
      break
    }
  }
  if (best < 0 || bestCorr <= 0) return null
  // Parabolic interpolation for sub-sample accuracy.
  const a = corr[best - 1], b = corr[best], c = corr[best + 1]
  const shift = (a - c) / (2 * (a - 2 * b + c)) || 0
  return sr / (best + shift)
}

export default function Tuner() {
  const [listening, setListening] = useState(false)
  const [error, setError] = useState(null)
  const [reading, setReading] = useState(null) // { note, octave, cents, freq, midi }
  const stream = useRef(null)
  const raf = useRef(null)
  const cents = useSpring(0, { stiffness: 140, damping: 18 })
  const rotate = useTransform(cents, (c) => `${Math.max(-50, Math.min(50, c)) * 0.9}deg`)

  useEffect(() => () => stop(), [])

  async function start() {
    setError(null)
    const ac = getAudioContext()
    if (!ac || !navigator.mediaDevices?.getUserMedia) {
      setError('This browser cannot use the microphone. Use the reference tones below instead.')
      return
    }
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
    } catch {
      setError('Microphone access was blocked. Allow it in your browser settings, or tune by ear with the reference tones.')
      return
    }
    const src = ac.createMediaStreamSource(stream.current)
    const analyser = ac.createAnalyser()
    analyser.fftSize = 4096
    src.connect(analyser)
    const buf = new Float32Array(analyser.fftSize)
    let smooth = null
    const loop = () => {
      analyser.getFloatTimeDomainData(buf)
      const f = detectPitch(buf, ac.sampleRate)
      if (f) {
        smooth = smooth ? smooth * 0.75 + f * 0.25 : f
        if (Math.abs(smooth - f) / f > 0.06) smooth = f
        const midiFloat = 69 + 12 * Math.log2(smooth / 440)
        const midi = Math.round(midiFloat)
        const c = Math.round((midiFloat - midi) * 100)
        cents.set(c)
        setReading({ note: NAMES[((midi % 12) + 12) % 12], octave: Math.floor(midi / 12) - 1, cents: c, freq: smooth, midi })
      }
      raf.current = requestAnimationFrame(loop)
    }
    loop()
    setListening(true)
  }

  function stop() {
    cancelAnimationFrame(raf.current)
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
    setListening(false)
  }

  const inTune = reading && Math.abs(reading.cents) <= 5
  const nearestString = reading ? OPEN_STRINGS_MIDI.reduce((best, m, i) => (Math.abs(m - reading.midi) < Math.abs(OPEN_STRINGS_MIDI[best] - reading.midi) ? i : best), 0) : -1

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative w-full max-w-xs">
        <svg viewBox="0 0 240 140" className="w-full" aria-hidden="true">
          <path d="M20 125 A100 100 0 0 1 220 125" fill="none" stroke="#2b2118" strokeWidth="14" strokeLinecap="round" />
          <path d="M106 26 A100 100 0 0 1 134 26" fill="none" stroke="#8FBF7A" strokeWidth="14" opacity=".9" />
          {Array.from({ length: 21 }, (_, i) => {
            const a = ((-90 + (i - 10) * 4.5) * Math.PI) / 180
            const r1 = i % 5 === 0 ? 78 : 84
            return <line key={i} x1={120 + Math.cos(a) * r1} y1={125 + Math.sin(a) * r1} x2={120 + Math.cos(a) * 90} y2={125 + Math.sin(a) * 90} stroke="#57463A" strokeWidth={i % 5 === 0 ? 2 : 1} />
          })}
          <text x="22" y="140" fontSize="10" fill="#A8957F">♭ −50</text>
          <text x="190" y="140" fontSize="10" fill="#A8957F">+50 ♯</text>
        </svg>
        <motion.div className="absolute bottom-[10.7%] left-1/2 h-[62%] w-[3px] -translate-x-1/2 rounded-full"
          style={{ rotate, transformOrigin: '50% 100%', background: inTune ? '#8FBF7A' : '#F0A63A', boxShadow: `0 0 16px ${inTune ? '#8FBF7A' : '#F0A63A'}` }} />
        <div className="absolute bottom-[6%] left-1/2 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-amber-brand bg-ink-900" />
      </div>

      <div className="text-center" aria-live="polite">
        <div className={`font-display text-6xl font-extrabold ${inTune ? 'text-moss' : 'text-cream'}`}>
          {reading ? reading.note : '♪'}
          {reading && <sub className="ml-0.5 text-xl text-muted">{reading.octave}</sub>}
        </div>
        <div className="text-sm text-muted">
          {reading ? (inTune ? 'In tune' : `${reading.cents > 0 ? '+' : ''}${reading.cents} cents · ${reading.cents > 0 ? 'tune down' : 'tune up'}`) : listening ? 'Play one open string…' : 'Standard tuning: E A D G B E'}
        </div>
      </div>

      <button type="button" onClick={listening ? stop : start} className="btn-primary w-full justify-center py-3.5">
        {listening ? <MicOff size={18} /> : <Mic size={18} />}
        {listening ? 'Stop listening' : 'Tune with microphone'}
      </button>
      {error && <p role="alert" className="text-center text-sm text-ember">{error}</p>}

      <div className="w-full">
        <p className="mb-2 text-center text-xs font-semibold uppercase tracking-[0.2em] text-muted">Reference tones</p>
        <div className="grid grid-cols-6 gap-2">
          {OPEN_STRINGS_MIDI.map((m, i) => (
            <button key={i} type="button" onClick={() => playNote(m, { gain: 0.5 })}
              className={`rounded-xl border py-2.5 text-center font-display text-lg font-bold transition hover:-translate-y-0.5 ${nearestString === i && listening ? 'border-amber-brand bg-amber-brand/15 text-amber-glow' : 'border-white/[0.08] bg-white/[0.04] text-cream hover:border-amber-brand/50'}`}
              aria-label={`Play string ${6 - i}, ${STRING_LABELS[i]} (${midiToFreq(m).toFixed(1)} hertz)`}>
              {STRING_LABELS[i]}
              <span className="block text-[10px] font-medium text-muted">{6 - i}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
