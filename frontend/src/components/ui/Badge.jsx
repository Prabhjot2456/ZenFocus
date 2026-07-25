import { motion } from 'framer-motion'

/**
 * Badge component for achievements
 */
export default function Badge({ icon, name, description, isUnlocked, progress = 0 }) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className={`relative rounded-2xl p-5 border transition-all duration-300 ${
        isUnlocked
          ? 'bg-white dark:bg-dark-card border-yellow-400/50 shadow-lg shadow-yellow-400/10'
          : 'bg-gray-100 dark:bg-dark-card/50 border-gray-200 dark:border-dark-border opacity-60 grayscale'
      }`}
    >
      <div className="text-center">
        <div className="text-4xl mb-3">{icon}</div>
        <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-1">{name}</h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">{description}</p>
        {/* Progress bar */}
        <div className="w-full bg-gray-200 dark:bg-dark-border rounded-full h-1.5">
          <motion.div
            className={`h-1.5 rounded-full ${isUnlocked ? 'bg-yellow-400' : 'bg-primary'}`}
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(progress, 100)}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-1">{Math.round(progress)}%</p>
      </div>
      {!isUnlocked && (
        <div className="absolute inset-0 flex items-center justify-center rounded-2xl">
          <span className="text-2xl opacity-30">🔒</span>
        </div>
      )}
    </motion.div>
  )
}
