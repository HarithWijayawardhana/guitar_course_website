import { useId } from 'react'

/** The Fretpath mark: a headstock whose strings run down the neck and become a path. */
export function LogoMark({ size = 36, className = '', title }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true} aria-label={title}>
      <defs>
        <linearGradient id={`a${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFD27A" />
          <stop offset=".55" stopColor="#F0A63A" />
          <stop offset="1" stopColor="#C9772A" />
        </linearGradient>
        <linearGradient id={`w${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8A5530" />
          <stop offset="1" stopColor="#5A3520" />
        </linearGradient>
      </defs>
      <g fill={`url(#a${id})`}>
        <rect x="5" y="7" width="7" height="4" rx="2" />
        <rect x="5" y="14" width="7" height="4" rx="2" />
        <rect x="5" y="21" width="7" height="4" rx="2" />
        <rect x="36" y="7" width="7" height="4" rx="2" />
        <rect x="36" y="14" width="7" height="4" rx="2" />
        <rect x="36" y="21" width="7" height="4" rx="2" />
      </g>
      <path d="M16 2h16a5 5 0 0 1 5 5.5L34.8 28H13.2L11 7.5A5 5 0 0 1 16 2Z" fill={`url(#a${id})`} />
      <rect x="17.5" y="28" width="13" height="18" rx="1.5" fill={`url(#w${id})`} />
      <rect x="16.5" y="27" width="15" height="2.4" rx="1" fill="#F6EAD6" />
      <rect x="17.5" y="36" width="13" height="1.1" fill="#E8C36A" opacity=".75" />
      <g stroke="#F6EAD6" strokeWidth="1" strokeLinecap="round" opacity=".9">
        <path d="M20.5 29.5V46" /><path d="M24 29.5V46" /><path d="M27.5 29.5V46" />
      </g>
      <g stroke="#5A3520" strokeWidth="1.6" strokeLinecap="round" fill="none">
        <path d="M17 6.5c3.5 3 3.5 8.5 7 11.5s3.5 6.5 0 9" />
        <path d="M31 6.5c-3.5 3-3.5 8.5-7 11.5" opacity=".55" />
      </g>
      <circle cx="24" cy="41.5" r="2.1" fill="#FFD27A" />
    </svg>
  )
}

export default function Logo({ className = '', size = 34, showTag = false }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} />
      <span className="leading-none">
        <span className="font-display text-[1.35rem] font-extrabold tracking-tight">
          <span className="text-cream">Fret</span>
          <span className="text-amber-brand">path</span>
        </span>
        {showTag && <span className="mt-1 block text-[0.6rem] font-semibold uppercase tracking-[0.25em] text-muted">One path · every stage</span>}
      </span>
    </span>
  )
}
