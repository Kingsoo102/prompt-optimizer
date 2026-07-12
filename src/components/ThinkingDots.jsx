import { motion } from 'motion/react'

// Subtle "thinking" indicator: a label plus three dots that gently rise and
// fall in sequence. Motion stays on transform/opacity only.
export function ThinkingDots({ label = 'Thinking' }) {
  return (
    <span className="inline-flex items-center gap-2" style={{ color: 'rgba(0,0,0,0.45)' }}>
      <span className="font-schibsted" style={{ fontSize: 15 }}>
        {label}
      </span>
      <span className="inline-flex items-end gap-1" style={{ paddingBottom: 2 }}>
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            style={{ width: 5, height: 5, borderRadius: 999, background: '#5ae14c', display: 'block' }}
            animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
            transition={{
              duration: 0.9,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.15,
            }}
          />
        ))}
      </span>
    </span>
  )
}
