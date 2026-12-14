import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { X, Activity, Gauge } from 'lucide-react'
import { tools, useTools } from '../../lib/tools'
import Metronome from './Metronome'
import Tuner from './Tuner'

export default function ToolsDrawer() {
  const t = useTools()
  const panel = useRef(null)
  useEffect(() => {
    if (!t.open) return
    const onKey = (e) => e.key === 'Escape' && tools.close()
    window.addEventListener('keydown', onKey)
    panel.current?.focus()
    return () => window.removeEventListener('keydown', onKey)
  }, [t.open])

  return (
    <AnimatePresence>
      {t.open && (
        <>
          <motion.div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={tools.close} />
          <motion.aside
            ref={panel}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Practice tools"
            className="fixed inset-y-0 right-0 z-[70] flex w-full max-w-md flex-col overflow-y-auto border-l border-white/[0.06] bg-ink-900/95 p-6 shadow-2xl backdrop-blur-xl outline-none"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
          >
            <div className="mb-6 flex items-center justify-between">
              <div className="flex rounded-full bg-white/[0.05] p-1" role="tablist">
                {[
                  ['metronome', 'Metronome', Activity],
                  ['tuner', 'Tuner', Gauge],
                ].map(([id, label, I]) => (
                  <button key={id} role="tab" aria-selected={t.tab === id} onClick={() => tools.setTab(id)}
                    className="relative rounded-full px-4 py-2 text-sm font-semibold">
                    {t.tab === id && <motion.span layoutId="tooltab" className="absolute inset-0 rounded-full bg-amber-brand" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
                    <span className={`relative flex items-center gap-1.5 ${t.tab === id ? 'text-ink-950' : 'text-sand'}`}><I size={15} />{label}</span>
                  </button>
                ))}
              </div>
              <button onClick={tools.close} className="tool-btn" aria-label="Close tools"><X size={18} /></button>
            </div>
            {/* Both stay mounted so the metronome keeps ticking while you check tuning. */}
            <div hidden={t.tab !== 'metronome'}><Metronome initialBpm={t.bpm} nonce={t.nonce} /></div>
            <div hidden={t.tab !== 'tuner'}><Tuner /></div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
