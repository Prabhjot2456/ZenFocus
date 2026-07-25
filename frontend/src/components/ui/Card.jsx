/**
 * Card Component
 * Glassmorphism card with optional hover animation and glow.
 *
 * Props:
 *  - children: card content
 *  - className: extra classes
 *  - hover: enable Framer Motion whileHover scale effect
 *  - glow: apply primary glow box-shadow
 *  - onClick: optional click handler (turns card into a clickable surface)
 */
import { motion } from 'framer-motion'

export default function Card({
  children,
  className = '',
  hover = false,
  glow = false,
  onClick,
}) {
  return (
    <motion.div
      onClick={onClick}
      // Smooth scale-up on hover when enabled
      whileHover={hover ? { scale: 1.02, y: -4 } : {}}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className={`
        rounded-2xl
        glass
        shadow-sm dark:shadow-none
        transition-shadow duration-300
        ${hover ? 'cursor-pointer hover:shadow-xl dark:hover:shadow-2xl' : ''}
        ${glow ? 'glow-primary' : ''}
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
    >
      {children}
    </motion.div>
  )
}
