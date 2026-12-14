import { useEffect, useRef } from 'react'

const COLORS = ['#FFD27A', '#F0A63A', '#C9772A', '#E8C36A', '#F6EAD6', '#E0684B', '#8FBF7A']

/** Lightweight canvas confetti burst. Skipped entirely for reduced-motion users. */
export default function Confetti({ fire, pieces = 160 }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!fire) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const dpr = window.devicePixelRatio || 1
    const resize = () => {
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
    }
    resize()
    const W = () => canvas.width
    const parts = Array.from({ length: pieces }, () => ({
      x: W() / 2 + (Math.random() - 0.5) * W() * 0.2,
      y: canvas.height * 0.45,
      vx: (Math.random() - 0.5) * 22 * dpr,
      vy: (-Math.random() * 20 - 8) * dpr,
      r: (Math.random() * 6 + 4) * dpr,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      c: COLORS[(Math.random() * COLORS.length) | 0],
      shape: Math.random() < 0.3 ? 'note' : 'rect',
    }))
    let raf
    let t = 0
    const tick = () => {
      t++
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (const p of parts) {
        p.vy += 0.55 * dpr
        p.vx *= 0.985
        p.x += p.vx
        p.y += p.vy
        p.rot += p.vr
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.globalAlpha = Math.max(0, 1 - t / 170)
        ctx.fillStyle = p.c
        if (p.shape === 'note') {
          ctx.font = `${p.r * 3}px serif`
          ctx.fillText('♪', 0, 0)
        } else ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2)
        ctx.restore()
      }
      if (t < 180) raf = requestAnimationFrame(tick)
      else ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [fire, pieces])
  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-[80] h-full w-full" aria-hidden="true" />
}
