import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { generateMotivation, getDailyTip } from '../../utils/motivation'
import { usePomodoroStore } from '../../stores/pomodoroStore'
import { useAnalyticsStore } from '../../stores/analyticsStore'
import { usePlannerStore } from '../../stores/plannerStore'
import { useAuthStore } from '../../stores/authStore'
import { FiZap, FiClock, FiTrendingUp, FiCalendar, FiMessageCircle, FiCloud, FiLogIn } from 'react-icons/fi'

/**
 * Right insights panel with AI coach, quick stats, and upcoming deadlines
 */
export default function InsightsPanel() {
  const [motivation, setMotivation] = useState({ message: '', type: '' })
  const { sessionsCompleted, streak, totalSessions, isBreak } = usePomodoroStore()
  const { getDailyTotal, getTotalHours } = useAnalyticsStore()
  const { tasks } = usePlannerStore()
  const { isAuthenticated, user, lastSynced } = useAuthStore()

  const todayMinutes = getDailyTotal()
  const upcomingTasks = tasks
    .filter(t => !t.isCompleted && t.deadline)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 3)

  // Refresh motivation every 30 seconds
  useEffect(() => {
    const update = () => {
      setMotivation(generateMotivation({
        sessionsToday: sessionsCompleted,
        totalSessions,
        currentStreak: streak,
        isOnBreak: isBreak,
      }))
    }
    update()
    const interval = setInterval(update, 30000)
    return () => clearInterval(interval)
  }, [sessionsCompleted, totalSessions, streak, isBreak])

  const formatLastSynced = (timestamp) => {
    if (!timestamp) return 'Never'
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now - date
    const diffMins = Math.floor(diffMs / 60000)
    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return `${diffHours}h ago`
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <aside className="hidden xl:block w-80 h-screen sticky top-0 border-l border-gray-200 dark:border-dark-border bg-gray-50/50 dark:bg-dark-bg/50 overflow-y-auto p-4 space-y-4">
      {/* Auth / Sync Status */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border p-4"
      >
        {isAuthenticated ? (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center flex-shrink-0">
              <FiCloud size={16} className="text-emerald-500" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-gray-900 dark:text-white">☁️ Cloud Synced</span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {user?.username || 'User'} · {formatLastSynced(lastSynced)}
              </p>
            </div>
          </div>
        ) : (
          <Link
            to="/auth"
            className="flex items-center gap-3 group"
          >
            <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/25 transition-colors">
              <FiLogIn size={16} className="text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-gray-900 dark:text-white group-hover:text-primary transition-colors">
                Sign in to sync data
              </p>
              <p className="text-xs text-gray-400">Keep your progress safe</p>
            </div>
          </Link>
        )}
      </motion.div>

      {/* AI Coach */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="rounded-2xl bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border p-4"
      >
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
            <FiMessageCircle size={16} className="text-white" />
          </div>
          <h3 className="font-semibold text-sm text-gray-900 dark:text-white">AI Coach</h3>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
          {motivation.message || getDailyTip()}
        </p>
        <p className="text-xs text-gray-400 mt-3 italic">{getDailyTip()}</p>
      </motion.div>

      {/* Quick Stats */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border p-4"
      >
        <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3">Quick Stats</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
              <FiClock size={14} />
              <span className="text-xs">Today&apos;s Focus</span>
            </div>
            <span className="text-sm font-semibold text-gray-900 dark:text-white">
              {todayMinutes >= 60 ? `${Math.floor(todayMinutes / 60)}h ${todayMinutes % 60}m` : `${todayMinutes}m`}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
              <FiZap size={14} />
              <span className="text-xs">Sessions</span>
            </div>
            <span className="text-sm font-semibold text-gray-900 dark:text-white">{sessionsCompleted}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
              <FiTrendingUp size={14} />
              <span className="text-xs">Streak</span>
            </div>
            <span className="text-sm font-semibold text-gray-900 dark:text-white">{streak} 🔥</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
              <FiClock size={14} />
              <span className="text-xs">Total Hours</span>
            </div>
            <span className="text-sm font-semibold text-gray-900 dark:text-white">{getTotalHours().toFixed(1)}h</span>
          </div>
        </div>
      </motion.div>

      {/* Upcoming Deadlines */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-2xl bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border p-4"
      >
        <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3">Upcoming</h3>
        {upcomingTasks.length > 0 ? (
          <div className="space-y-2">
            {upcomingTasks.map(task => (
              <div key={task.id} className="flex items-start gap-2 p-2 rounded-lg bg-gray-50 dark:bg-dark-card-hover">
                <FiCalendar size={12} className="text-primary mt-0.5 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-gray-900 dark:text-white truncate">{task.title}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(task.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-gray-400">No upcoming deadlines</p>
        )}
      </motion.div>
    </aside>
  )
}
