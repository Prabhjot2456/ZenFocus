/**
 * Modal Component
 * Animated dialog overlay with backdrop blur.
 * Uses AnimatePresence for smooth enter / exit transitions.
 *
 * Props:
 *  - isOpen: boolean – controls visibility
 *  - onClose: callback to close the modal
 *  - title: optional heading string
 *  - children: body content
 *  - size: 'sm' | 'md' | 'lg'
 */
import { AnimatePresence, motion } from 'framer-motion'
import { FiX } from 'react-icons/fi'

// ── Width per size ──────────────────────────────────────────────────────
const SIZES = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
}

// ── Framer variants ─────────────────────────────────────────────────────
const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}

const panelVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 25 } },
  exit: { opacity: 0, scale: 0.95, y: 20, transition: { duration: 0.15 } },
}

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        /* ── Backdrop overlay ──────────────────────────────────────── */
        <motion.div
          key="modal-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
        >
          {/* Clickable blur backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* ── Panel ────────────────────────────────────────────── */}
          <motion.div
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={`
              relative w-full ${SIZES[size] || SIZES.md}
              bg-[#0f172a] border border-white/10
              rounded-2xl shadow-2xl shadow-black
              overflow-hidden
            `}
          >
            {/* Header (if title provided) */}
            {title && (
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
                <h2 className="text-lg font-semibold text-white">
                  {title}
                </h2>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-white
                             hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <FiX size={20} />
                </button>
              </div>
            )}

            {/* Close button when no title */}
            {!title && (
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400
                           hover:text-white
                           hover:bg-white/5 transition-colors cursor-pointer z-10"
              >
                <FiX size={20} />
              </button>
            )}

            {/* Body */}
            <div className="px-6 py-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
