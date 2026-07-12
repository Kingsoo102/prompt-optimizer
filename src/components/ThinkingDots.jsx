import { motion } from 'motion/react'

// Subtle "thinking" indicator: the label shimmers left-to-right while three
// dots gently rise and fall in sequence. Motion stays on transform/opacity /
// background-position only.
export function ThinkingDots({ label = 'Thinking' }) {
  return (
    <span className="inline-flex items-center gap-2">
      <motion.span
        className="font-schibsted"
        style={{
          fontSize: 15,
          fontWeight: 500,
          backgroundImage:
            'linear-gradient(90deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.35) 35%, #5ae14c 50%, rgba(0,0,0,0.35) 65%, rgba(0,0,0,0.35) 100%)',
          backgroundSize: '220% 100%',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
        }}
        animate={{ backgroundPositionX: ['150%', '-50%'], y: [0, -2, 0] }}
        transition={{
          backgroundPositionX: { duration: 1.6, repeat: Infinity, ease: 'linear' },
          y: { duration: 1.4, repeat: Infinity, ease: 'easeInOut' },
        }}
      >
        {label}
      </motion.span>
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
