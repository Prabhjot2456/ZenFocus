import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Card from '../../components/ui/Card'
import { apiGetLeaderboard } from '../../utils/api'
import { useAuthStore } from '../../stores/authStore'
import { FiTrendingUp, FiClock, FiAward, FiZap, FiRefreshCw } from 'react-icons/fi'

const CATEGORIES = [
  { key: 'focus_hours', label: 'Focus Hours', icon: FiClock, unit: 'h', field: 'total_focus_hours' },
  { key: 'sessions', label: 'Sessions', icon: FiZap, unit: '', field: 'total_sessions' },
  { key: 'streak', label: 'Streak', icon: FiTrendingUp, unit: ' days', field: 'streak_days' },
  { key: 'points', label: 'Points', icon: FiAward, unit: ' pts', field: 'achievement_points' },
]

const MEDAL_COLORS = [
  'from-yellow-400 to-amber-500',    // Gold
  'from-gray-300 to-gray-400',       // Silver
  'from-amber-600 to-orange-700',    // Bronze
]

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }
const stagger = { visible: { transition: { staggerChildren: 0.06 } } }

export default function LeaderboardPage() {
  const [category, setCategory] = useState('focus_hours')
  const [leaders, setLeaders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { user } = useAuthStore()

  const fetchLeaderboard = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await apiGetLeaderboard(category)
      setLeaders(data.leaders || [])
    } catch (err) {
      setError(err.message)
      setLeaders([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLeaderboard()
  }, [category])

  const currentCategory = CATEGORIES.find(c => c.key === category)

  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
      {/* Header */}
      <motion.div variants={fadeUp}>
        <h1 className="text-2xl md:text-3xl font-bold text-white">
          <span className="text-white">Leaderboard</span>
        </h1>
        <p className="text-gray-400 mt-1">See how you stack up against other users</p>
      </motion.div>

      {/* Category Tabs */}
      <motion.div variants={fadeUp} className="flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map(cat => (
          <button
            key={cat.key}
            onClick={() => setCategory(cat.key)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all border ${
              category === cat.key
                ? 'bg-primary/20 text-white border-primary shadow-[0_0_10px_rgba(124,58,237,0.5)]'
                : 'bg-white/5 text-gray-400 border-white/10 hover:border-white/30 hover:text-white'
            }`}
          >
            <cat.icon size={16} />
            {cat.label}
          </button>
        ))}
        <button onClick={fetchLeaderboard} className="p-2.5 rounded-xl border border-white/10 bg-white/5 text-gray-400 hover:text-primary hover:border-primary/40 transition-all ml-auto">
          <FiRefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </motion.div>

      {/* Error state */}
      {error && (
        <motion.div variants={fadeUp}>
          <Card className="p-6 text-center border-white/5 bg-[#0f172a]/80 backdrop-blur-xl">
            <p className="text-danger mb-2">⚠️ {error}</p>
            <p className="text-sm text-gray-400">Make sure the backend server is running on port 3001</p>
          </Card>
        </motion.div>
      )}

      {/* Loading skeleton */}
      {loading && !error && (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-20 rounded-2xl bg-white/5 animate-pulse border border-white/10" />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && leaders.length === 0 && (
        <motion.div variants={fadeUp}>
          <Card className="p-12 text-center border-white/5 bg-[#0f172a]/80 backdrop-blur-xl">
            <span className="text-6xl block mb-4">🏆</span>
            <h3 className="text-xl font-bold text-white mb-2">No leaders yet</h3>
            <p className="text-gray-400">Be the first! Complete focus sessions and sync your data.</p>
          </Card>
        </motion.div>
      )}

      {/* Podium (top 3) */}
      {!loading && !error && leaders.length >= 3 && (
        <motion.div variants={fadeUp} className="grid grid-cols-3 gap-3 items-end">
          {[leaders[1], leaders[0], leaders[2]].map((leader, idx) => {
            const rank = idx === 0 ? 2 : idx === 1 ? 1 : 3
            const heights = { 1: 'h-36', 2: 'h-28', 3: 'h-24' }
            const medalIdx = rank - 1
            const medals = ['🥇', '🥈', '🥉']
            return (
              <motion.div
                key={leader.user_id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + idx * 0.1 }}
                className="flex flex-col items-center"
              >
                <span className="text-3xl mb-2">{leader.avatar || '🧑‍💻'}</span>
                <p className="text-sm font-bold text-white truncate max-w-full">{leader.username}</p>
                <p className="text-xs text-gray-400 mb-2">
                  {leader[currentCategory.field]}{currentCategory.unit}
                </p>
                <div className={`${heights[rank]} w-full rounded-t-xl bg-gradient-to-t ${MEDAL_COLORS[medalIdx]} flex items-start justify-center pt-3`}>
                  <span className="text-2xl">{medals[medalIdx]}</span>
                </div>
              </motion.div>
            )
          })}
        </motion.div>
      )}

      {/* Rankings list */}
      {!loading && !error && leaders.length > 0 && (
        <motion.div variants={fadeUp} className="space-y-2">
          {leaders.map((leader, i) => {
            const isCurrentUser = user && user.id === leader.user_id
            return (
              <motion.div
                key={leader.user_id}
                variants={fadeUp}
                className={`flex items-center gap-4 px-5 py-4 rounded-2xl transition-all border ${
                  isCurrentUser
                    ? 'bg-primary/20 border-primary shadow-[0_0_15px_rgba(124,58,237,0.2)]'
                    : 'bg-[#0f172a]/80 backdrop-blur-xl border-white/10 hover:border-white/30'
                }`}
              >
                {/* Rank */}
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                  i < 3
                    ? `bg-gradient-to-br ${MEDAL_COLORS[i]} text-white`
                    : 'bg-white/5 text-gray-400 border border-white/10'
                }`}>
                  {i + 1}
                </div>

                {/* Avatar & Name */}
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="text-2xl flex-shrink-0">{leader.avatar || '🧑‍💻'}</span>
                  <div className="min-w-0">
                    <p className={`text-sm font-semibold truncate ${isCurrentUser ? 'text-primary' : 'text-white'}`}>
                      {leader.username} {isCurrentUser && '(You)'}
                    </p>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex items-center gap-4 text-sm">
                  <div className="text-right">
                    <p className="font-bold text-white">
                      {currentCategory.field === 'total_focus_hours'
                        ? leader[currentCategory.field]?.toFixed(1)
                        : leader[currentCategory.field]}
                      {currentCategory.unit}
                    </p>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </motion.div>
      )}
    </motion.div>
  )
}
