/**
 * ProgressRing Component
 * Animated SVG circular progress indicator with label support.
 *
 * Props:
 *  - percentage: 0–100 value for ring fill
 *  - size: overall diameter in px (default 200)
 *  - strokeWidth: ring thickness (default 8)
 *  - color: stroke colour for the filled arc (default primary)
 *  - label: large centre text (e.g. timer)
 *  - sublabel: smaller text below the label
 *  - children: optional custom centre content (overrides label/sublabel)
 */
import { motion } from 'framer-motion'

export default function ProgressRing({
  percentage = 0,
  size = 200,
  strokeWidth = 8,
  color = 'var(--color-primary)',
  label,
  sublabel,
  children,
}) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percentage / 100) * circumference

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-gray-200 dark:text-dark-border/40"
        />
        {/* Animated progress arc */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
        />
      </svg>

      {/* Centre content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {children ? (
          children
        ) : (
          <>
            {label && (
              <span className="text-2xl font-bold text-gray-900 dark:text-white">
                {label}
              </span>
            )}
            {sublabel && (
              <span className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {sublabel}
              </span>
            )}
          </>
        )}
      </div>
    </div>
  )
}
