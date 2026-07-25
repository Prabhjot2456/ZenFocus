/**
 * Button Component
 * Premium, animated button with multiple variants and sizes.
 * Uses Framer Motion for scale / glow hover & tap effects.
 *
 * Props:
 *  - variant: 'primary' | 'secondary' | 'ghost' | 'danger'
 *  - size: 'sm' | 'md' | 'lg'
 *  - icon: optional left-side icon element (React node or component)
 *  - loading: shows a spinner and disables interaction
 *  - disabled, onClick, className, children, type
 */
import { motion } from 'framer-motion'

// ── Variant class maps ──────────────────────────────────────────────────
const VARIANTS = {
  primary:
    'bg-primary/20 text-white border border-primary/50 shadow-[0_0_15px_rgba(124,58,237,0.3)] hover:bg-primary/30 hover:border-primary',
  secondary:
    'border border-white/10 text-white bg-[#1e293b] hover:bg-white/5 hover:border-white/20',
  ghost:
    'bg-transparent text-gray-400 hover:bg-white/5 hover:text-white',
  danger:
    'bg-red-500/20 text-red-500 border border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.3)] hover:bg-red-500/30',
}

// ── Size class maps ─────────────────────────────────────────────────────
const SIZES = {
  sm: 'px-4 py-2 text-sm gap-1.5',
  md: 'px-6 py-3 text-base gap-2',
  lg: 'px-8 py-4 text-lg gap-2.5',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  className = '',
  icon: Icon,
  loading = false,
  type = 'button',
  ...rest
}) {
  const isDisabled = disabled || loading

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      whileHover={isDisabled ? {} : { scale: 1.03 }}
      whileTap={isDisabled ? {} : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      className={`
        inline-flex items-center justify-center font-medium rounded-xl
        transition-colors duration-200 cursor-pointer select-none
        focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2
        dark:focus:ring-offset-dark-bg
        disabled:opacity-50 disabled:cursor-not-allowed
        ${VARIANTS[variant] || VARIANTS.primary}
        ${SIZES[size] || SIZES.md}
        ${className}
      `}
      {...rest}
    >
      {/* Spinner – visible only while loading */}
      {loading && (
        <svg
          className="animate-spin -ml-1 h-4 w-4"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
          />
        </svg>
      )}

      {/* Optional left icon – accepts a component or element */}
      {!loading && Icon && (
        typeof Icon === 'function'
          ? <Icon className="shrink-0" />
          : <span className="shrink-0">{Icon}</span>
      )}

      {children}
    </motion.button>
  )
}
