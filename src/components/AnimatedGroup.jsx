'use client'
// motion-primitives — AnimatedGroup
// https://motion-primitives.com/docs/animated-group
// Staggers children into view. Each direct child is wrapped in a motion item.
import { motion } from 'motion/react'

const defaultContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
}

const defaultItemVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}

const presetVariants = {
  fade: {},
  slide: {
    hidden: { y: 20 },
    visible: { y: 0 },
  },
  scale: {
    hidden: { scale: 0.8 },
    visible: { scale: 1 },
  },
  blur: {
    hidden: { filter: 'blur(4px)' },
    visible: { filter: 'blur(0px)' },
  },
  'blur-slide': {
    hidden: { filter: 'blur(4px)', y: 20 },
    visible: { filter: 'blur(0px)', y: 0 },
  },
}

const addDefaults = (item) => ({
  hidden: { ...defaultItemVariants.hidden, ...(item.hidden || {}) },
  visible: { ...defaultItemVariants.visible, ...(item.visible || {}) },
})

export function AnimatedGroup({ children, className, variants, preset = 'fade', as = 'div', asChild = 'div', childClassName, style }) {
  const MotionTag = motion[as] || motion.div
  const MotionChild = motion[asChild] || motion.div

  const selectedItem = variants?.item ? variants.item : addDefaults(presetVariants[preset] || {})
  const containerVariants = variants?.container || defaultContainerVariants

  const items = Array.isArray(children) ? children : [children]

  return (
    <MotionTag initial="hidden" animate="visible" variants={containerVariants} className={className} style={style}>
      {items.map((child, index) => (
        <MotionChild key={index} variants={selectedItem} className={childClassName}>
          {child}
        </MotionChild>
      ))}
    </MotionTag>
  )
}
