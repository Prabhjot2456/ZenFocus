/**
 * Skeleton loading placeholder with shimmer animation
 */
export default function Skeleton({ width = '100%', height = '20px', rounded = 'rounded-lg', className = '' }) {
  return (
    <div
      className={`bg-gray-200 dark:bg-dark-card animate-pulse ${rounded} ${className}`}
      style={{ width, height }}
    />
  )
}
