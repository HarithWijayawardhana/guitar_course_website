import { motion } from 'framer-motion'

/** Renders tab text with fret numbers highlighted. Lines are high e first. */
export default function Tab({ title, lines = [] }) {
  return (
    <figure className="w-full">
      {title && <figcaption className="mb-2 text-sm font-medium text-sand">{title}</figcaption>}
      <motion.pre
        initial={{ opacity: 0, x: -12 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="overflow-x-auto rounded-xl border border-white/[0.06] bg-ink-950/70 p-4 font-mono text-[13px] leading-6 text-muted"
        aria-label={`Tab${title ? `: ${title}` : ''}`}
        tabIndex={0}
      >
        {lines.map((line, i) => (
          <div key={i} className="whitespace-pre">
            {line.split(/(\d+|[hpb\/\\~r]+)/).map((part, j) =>
              /^\d+$/.test(part) ? (
                <span key={j} className="font-bold text-amber-glow">{part}</span>
              ) : /^[hpb\/\\~r]+$/.test(part) && j > 1 ? (
                <span key={j} className="text-ember">{part}</span>
              ) : (
                <span key={j}>{part}</span>
              ),
            )}
          </div>
        ))}
      </motion.pre>
    </figure>
  )
}
