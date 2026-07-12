'use client'
// motion-primitives — TextEffect
// https://motion-primitives.com/docs/text-effect
// Animates text in by character or word using a staggered container.
import { AnimatePresence, motion } from 'motion/react'

const defaultContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
  exit: {
    transition: { staggerChildren: 0.02, staggerDirection: -1 },
  },
}

const defaultItemVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
}

const presetVariants = {
  blur: {
    container: defaultContainerVariants,
    item: {
      hidden: { opacity: 0, filter: 'blur(12px)', y: 8 },
      visible: { opacity: 1, filter: 'blur(0px)', y: 0 },
      exit: { opacity: 0, filter: 'blur(12px)', y: 8 },
    },
  },
  fade: {
    container: defaultContainerVariants,
    item: {
      hidden: { opacity: 0, y: 10 },
      visible: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -10 },
    },
  },
  scale: {
    container: defaultContainerVariants,
    item: {
      hidden: { opacity: 0, scale: 0 },
      visible: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 0 },
    },
  },
}

export function TextEffect({
  children,
  per = 'word',
  as = 'p',
  variants,
  className,
  preset = 'fade',
  delay = 0,
  trigger = true,
  style,
  segmentWrapperClassName,
}) {
  const MotionTag = motion[as] || motion.p
  const content = typeof children === 'string' ? children : String(children ?? '')

  let segments
  if (per === 'char') segments = content.split('')
  else segments = content.split(/(\s+)/)

  const selected = variants
    ? { container: variants.container ?? defaultContainerVariants, item: variants.item ?? defaultItemVariants }
    : presetVariants[preset] || presetVariants.fade

  // Inject the requested delay before the first child animates, without
  // mutating the preset's shared variant objects.
  const containerVariants = {
    ...selected.container,
    visible: {
      ...selected.container.visible,
      transition: { ...(selected.container.visible?.transition || {}), delayChildren: delay },
    },
  }

  return (
    <AnimatePresence>
      {trigger && (
        <MotionTag
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={containerVariants}
          className={className}
          style={style}
        >
          {segments.map((segment, i) => (
            <span key={`${segment}-${i}`} className={segmentWrapperClassName} style={{ display: per === 'char' ? 'inline-block' : 'inline' }}>
              <motion.span
                variants={selected.item}
                style={{ display: per === 'char' ? 'inline-block' : 'inline', whiteSpace: 'pre' }}
              >
                {segment}
              </motion.span>
            </span>
          ))}
        </MotionTag>
      )}
    </AnimatePresence>
  )
}
