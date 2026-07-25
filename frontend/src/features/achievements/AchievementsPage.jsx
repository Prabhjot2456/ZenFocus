import { useState } from 'react'
import { motion } from 'framer-motion'
import Card from '../../components/ui/Card'
import { useAchievementStore } from '../../stores/achievementStore'
import { usePomodoroStore } from '../../stores/pomodoroStore'
import { useAnalyticsStore } from '../../stores/analyticsStore'
import { FiAward, FiLock } from 'react-icons/fi'

const DEFAULT_ACHIEVEMENTS = [
  { id: 'first_session', name: 'First Steps', description: 'Complete your first focus session', icon: '🎯', requirement: 1, category: 'sessions' },
  { id: 'ten_sessions', name: 'Getting Started', description: 'Complete 10 focus sessions', icon: '⭐', requirement: 10, category: 'sessions' },
  { id: 'fifty_sessions', name: 'Dedicated Learner', description: 'Complete 50 focus sessions', icon: '🔥', requirement: 50, category: 'sessions' },
  { id: 'hundred_sessions', name: 'Centurion', description: 'Complete 100 focus sessions', icon: '💎', requirement: 100, category: 'sessions' },
  { id: 'week_streak', name: 'Week Warrior', description: 'Maintain a 7-day streak', icon: '⚡', requirement: 7, category: 'streaks' },
  { id: 'month_streak', name: 'Monthly Master', description: 'Maintain a 30-day streak', icon: '🏆', requirement: 30, category: 'streaks' },
  { id: 'hundred_hours', name: 'Time Lord', description: 'Focus for 100 hours total', icon: '⏰', requirement: 100, category: 'time', unit: 'h' },
  { id: 'productivity_master', name: 'Productivity Master', description: 'Unlock all other achievements', icon: '👑', requirement: 7, category: 'special' },
]

const CATEGORIES = ['All', 'Sessions', 'Streaks', 'Time', 'Special']

export default function AchievementsPage() {
  const [category, setCategory] = useState('All')
  const { achievements: storeAchievements, totalPoints } = useAchievementStore()
  const { totalSessions, streak } = usePomodoroStore()
  const { getTotalHours } = useAnalyticsStore()

  // Merge store achievements with defaults
  const achievements = DEFAULT_ACHIEVEMENTS.map(def => {
    const stored = storeAchievements.find(a => a.id === def.id)
    let currentProgress = 0
    if (def.category === 'sessions') currentProgress = totalSessions
    else if (def.category === 'streaks') currentProgress = streak
    else if (def.category === 'time') currentProgress = Math.round(getTotalHours() * 100) / 100
    else if (def.category === 'special') currentProgress = storeAchievements.filter(a => a.isUnlocked).length

    return {
      ...def,
      isUnlocked: stored?.isUnlocked || false,
      unlockedAt: stored?.unlockedAt || null,
      progress: Math.min((currentProgress / def.requirement) * 100, 100),
      currentProgress,
    }
  })

  const filtered = category === 'All' ? achievements : achievements.filter(a => a.category === category.toLowerCase())
  const unlockedCount = achievements.filter(a => a.isUnlocked).length

  const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }

  return (
    <motion.div initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.08 } } }} className="space-y-6">
      <motion.div variants={fadeUp}>
        <h1 className="text-2xl md:text-3xl font-bold text-white">Achievements</h1>
        <p className="text-gray-400 mt-1">Earn badges and track your milestones</p>
      </motion.div>

      {/* Summary */}
      <motion.div variants={fadeUp} className="grid grid-cols-2 gap-4">
        <Card className="p-5 text-center border-white/5 bg-[#0f172a]/80 backdrop-blur-xl">
          <FiAward size={24} className="mx-auto text-primary mb-2" />
          <p className="text-3xl font-bold text-white">{totalPoints}</p>
          <p className="text-sm text-gray-400">Total Points</p>
        </Card>
        <Card className="p-5 text-center border-white/5 bg-[#0f172a]/80 backdrop-blur-xl">
          <div className="text-2xl mb-2">🏅</div>
          <p className="text-3xl font-bold text-white">{unlockedCount}/{achievements.length}</p>
          <p className="text-sm text-gray-400">Unlocked</p>
        </Card>
      </motion.div>

      {/* Category tabs */}
      <motion.div variants={fadeUp} className="flex gap-2 flex-wrap">
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setCategory(c)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${category === c ? 'bg-primary/20 border-primary text-white shadow-[0_0_8px_rgba(124,58,237,0.5)]' : 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10'}`}>
            {c}
          </button>
        ))}
      </motion.div>

      {/* Badges Grid */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map((badge, i) => (
          <motion.div
            key={badge.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ scale: 1.03 }}
          >
            <Card className={`p-5 text-center relative overflow-hidden border-white/5 bg-[#0f172a]/80 backdrop-blur-xl ${
              badge.isUnlocked
                ? 'shadow-[0_0_15px_rgba(124,58,237,0.15)] border-primary/30'
                : 'opacity-70'
            }`}>
              {!badge.isUnlocked && (
                <div className="absolute top-2 right-2">
                  <FiLock size={14} className="text-gray-400" />
                </div>
              )}
              <div className={`text-5xl mb-3 ${!badge.isUnlocked ? 'grayscale' : ''}`}>
                {badge.icon}
              </div>
              <h3 className="font-semibold text-sm text-white">{badge.name}</h3>
              <p className="text-xs text-gray-400 mt-1">{badge.description}</p>
              <div className="mt-3">
                <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                  <motion.div
                    className={`h-1.5 rounded-full ${badge.isUnlocked ? 'bg-primary shadow-[0_0_8px_rgba(124,58,237,0.8)]' : 'bg-primary/50'}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${badge.progress}%` }}
                    transition={{ duration: 1, delay: i * 0.05 }}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  {badge.currentProgress}{badge.unit ? badge.unit : ''}/{badge.requirement}{badge.unit ? badge.unit : ''}
                </p>
              </div>
              {badge.isUnlocked && badge.unlockedAt && (
                <p className="text-xs text-primary mt-2 font-medium">
                  ✨ Unlocked {new Date(badge.unlockedAt).toLocaleDateString()}
                </p>
              )}
            </Card>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  )
}
