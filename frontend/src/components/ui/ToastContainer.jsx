/**
 * ToastContainer Component
 * Renders toast notifications at the bottom-right corner.
 * Toasts animate in from the right and auto-dismiss with a progress bar.
 *
 * Reads from useToastStore (see stores/toastStore.js).
 */
import { AnimatePresence, motion } from 'framer-motion'
import { FiCheckCircle, FiAlertCircle, FiInfo, FiAlertTriangle, FiX } from 'react-icons/fi'
import { useToastStore } from '../../stores/toastStore'
import { useEffect, useState } from 'react'

// ── Per-type styles & icons ─────────────────────────────────────────────
const TYPE_CONFIG = {
  success: {
    icon: FiCheckCircle,
    bg: 'bg-success/10 dark:bg-success/20',
    border: 'border-success/30',
    text: 'text-success',
    progress: 'bg-success',
  },
  error: {
    icon: FiAlertCircle,
    bg: 'bg-danger/10 dark:bg-danger/20',
    border: 'border-danger/30',
    text: 'text-danger',
    progress: 'bg-danger',
  },
  info: {
    icon: FiInfo,
    bg: 'bg-blue-500/10 dark:bg-blue-500/20',
    border: 'border-blue-500/30',
    text: 'text-blue-500',
    progress: 'bg-blue-500',
  },
  warning: {
    icon: FiAlertTriangle,
    bg: 'bg-warning/10 dark:bg-warning/20',
    border: 'border-warning/30',
    text: 'text-warning',
    progress: 'bg-warning',
  },
}

/* ── Single toast item (handles its own progress bar) ──────────────── */
function ToastItem({ toast, onRemove }) {
  const cfg = TYPE_CONFIG[toast.type] || TYPE_CONFIG.info
  const Icon = cfg.icon
  const [progress, setProgress] = useState(100)

  // Animate progress bar countdown
  useEffect(() => {
    const start = Date.now()
    const interval = setInterval(() => {
      const elapsed = Date.now() - start
      const remaining = Math.max(0, 100 - (elapsed / toast.duration) * 100)
      setProgress(remaining)
      if (remaining <= 0) clearInterval(interval)
    }, 50)
    return () => clearInterval(interval)
  }, [toast.duration])

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 80, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 80, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      className={`
        relative flex items-start gap-3 w-80 p-4 rounded-xl border
        bg-white dark:bg-dark-card
        ${cfg.border}
        shadow-lg dark:shadow-2xl overflow-hidden
      `}
    >
      {/* Icon */}
      <Icon className={`shrink-0 mt-0.5 ${cfg.text}`} size={20} />

      {/* Message */}
      <p className="flex-1 text-sm text-gray-800 dark:text-gray-200 leading-snug">
        {toast.message}
      </p>

      {/* Dismiss */}
      <button
        onClick={() => onRemove(toast.id)}
        className="shrink-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors cursor-pointer"
      >
        <FiX size={16} />
      </button>

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-100 dark:bg-dark-border">
        <div
          className={`h-full ${cfg.progress} transition-all duration-100 ease-linear`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </motion.div>
  )
}

/* ── Container – renders in bottom-right ───────────────────────────── */
export default function ToastContainer() {
  const { toasts, removeToast } = useToastStore()

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <ToastItem toast={toast} onRemove={removeToast} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  )
}
