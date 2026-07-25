import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import Card from '../../components/ui/Card'
import { useAnalyticsStore } from '../../stores/analyticsStore'
import { usePomodoroStore } from '../../stores/pomodoroStore'
import { useAchievementStore } from '../../stores/achievementStore'
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { FiClock, FiTrendingUp, FiAward, FiCalendar, FiZap, FiBarChart2 } from 'react-icons/fi'

const COLORS = ['#7c3aed', '#8b5cf6', '#3b82f6', '#14b8a6']
const RANGES = ['Week', 'Month', 'Year']

const STAT_GRADIENTS = [
  'from-primary to-[#14b8a6]',
  'from-[#7c3aed] to-[#8b5cf6]',
  'from-[#8b5cf6] to-[#3b82f6]',
  'from-[#3b82f6] to-[#14b8a6]',
  'from-primary to-[#7c3aed]',
  'from-[#7c3aed] to-[#3b82f6]',
]

/* ──────────────────────────────────────────────
   Custom glassmorphism tooltip for all charts
   ────────────────────────────────────────────── */
function GlassTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="backdrop-blur-xl bg-white/10 dark:bg-white/[0.06] border border-white/20 dark:border-white/10 rounded-2xl px-4 py-3 shadow-2xl shadow-black/20">
      {label && (
        <p className="text-xs font-semibold text-gray-300 mb-1.5 tracking-wide uppercase">{label}</p>
      )}
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
          <span className="text-sm text-white/80 capitalize">{entry.name}:</span>
          <span className="text-sm font-bold text-white">{entry.value}</span>
        </div>
      ))}
    </div>
  )
}

/* ──────────────────────────────────────────────
   Empty state placeholder
   ────────────────────────────────────────────── */
function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center py-20 text-center"
    >
      <span className="text-6xl mb-4 block" role="img" aria-label="chart">📊</span>
      <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-1">
        No data yet
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs">
        Start a focus session to see your analytics here
      </p>
    </motion.div>
  )
}

export default function AnalyticsPage() {
  const [range, setRange] = useState('Week')
  const { focusSessions, getDailyTotal, getWeeklyTotal, getMonthlyTotal, getBestDay, getTotalHours } = useAnalyticsStore()
  const { totalSessions, streak, longestStreak } = usePomodoroStore()
  const { achievements, totalPoints } = useAchievementStore()

  const hasData = focusSessions.length > 0

  // Generate chart data — real data only, no random demo values
  const chartData = useMemo(() => {
    const days = range === 'Week' ? 7 : range === 'Month' ? 30 : 365
    const data = []
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      const daySessions = focusSessions.filter(s => s.date === dateStr)
      const totalMin = daySessions.reduce((sum, s) => sum + s.duration, 0)
      const label = range === 'Year'
        ? date.toLocaleDateString('en-US', { month: 'short' })
        : date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' })
      data.push({
        name: label,
        focus: totalMin,
        sessions: daySessions.length,
      })
    }
    // For year view, aggregate by month
    if (range === 'Year') {
      const monthly = {}
      data.forEach(d => {
        if (!monthly[d.name]) monthly[d.name] = { name: d.name, focus: 0, sessions: 0 }
        monthly[d.name].focus += d.focus
        monthly[d.name].sessions += d.sessions
      })
      return Object.values(monthly)
    }
    return data
  }, [range, focusSessions])

  const pieData = useMemo(() => {
    if (!hasData) return []
    const types = {}
    focusSessions.forEach(s => { types[s.type] = (types[s.type] || 0) + s.duration })
    return Object.entries(types).map(([name, value]) => ({ name, value }))
  }, [focusSessions, hasData])

  const bestDay = getBestDay()
  const totalHours = hasData ? getTotalHours() : 0

  const stats = [
    { icon: FiClock, label: 'Total Hours', value: hasData ? `${totalHours.toFixed(1)}h` : '—', gradient: STAT_GRADIENTS[0] },
    { icon: FiCalendar, label: 'Best Day', value: bestDay || '—', gradient: STAT_GRADIENTS[1] },
    { icon: FiTrendingUp, label: 'Current Streak', value: streak ? `${streak} days` : '—', gradient: STAT_GRADIENTS[2] },
    { icon: FiZap, label: 'Longest Streak', value: longestStreak ? `${longestStreak} days` : '—', gradient: STAT_GRADIENTS[3] },
    { icon: FiBarChart2, label: 'Sessions', value: totalSessions || '—', gradient: STAT_GRADIENTS[4] },
    { icon: FiAward, label: 'Points', value: totalPoints || '—', gradient: STAT_GRADIENTS[5] },
  ]

  const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }

  const rangeLabelMap = { Week: 'the past week', Month: 'the past month', Year: 'the past year' }

  return (
    <motion.div initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.08 } } }} className="space-y-6">
      {/* Page Header */}
      <motion.div variants={fadeUp}>
        <h1 className="text-2xl md:text-3xl font-bold text-white">Analytics</h1>
        <p className="text-gray-400 mt-1">Track your productivity patterns</p>
      </motion.div>

      {/* Stats Cards */}
      <motion.div variants={fadeUp} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {stats.map((s, i) => (
          <motion.div
            key={i}
            whileHover={{ y: -3, scale: 1.02 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          >
            <Card className="relative overflow-hidden p-4 text-center group">
              {/* Gradient accent bar */}
              <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${s.gradient} opacity-80 group-hover:opacity-100 transition-opacity`} />

              <div className={`mx-auto mb-2.5 w-9 h-9 rounded-xl bg-gradient-to-br ${s.gradient} flex items-center justify-center shadow-lg`}>
                <s.icon size={17} className="text-white" />
              </div>
              <p className="text-xl font-bold text-white leading-tight">{s.value}</p>
              <p className="text-[11px] text-gray-500 mt-1 font-medium tracking-wide uppercase">{s.label}</p>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Range Selector */}
      <motion.div variants={fadeUp} className="flex gap-2">
        {RANGES.map(r => (
          <button
            key={r}
            onClick={() => setRange(r)}
            className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
              range === r
                ? 'bg-primary/20 border border-primary text-white shadow-[0_0_10px_rgba(124,58,237,0.5)] scale-[1.03]'
                : 'bg-white/5 border border-white/5 text-gray-400 hover:text-white hover:bg-white/10'
            }`}
          >
            {r}
          </button>
        ))}
      </motion.div>

      {/* Overview summary */}
      {hasData && (
        <motion.div variants={fadeUp}>
          <div className="glass rounded-2xl px-5 py-3.5 flex items-center gap-3">
            <span className="text-xl">🔥</span>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              <span className="font-semibold text-gray-800 dark:text-white">You've been productive!</span>{' '}
              Here's your focus breakdown for {rangeLabelMap[range]}.
            </p>
          </div>
        </motion.div>
      )}

      {/* Empty state or charts */}
      {!hasData ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Focus Time Area Chart */}
          <motion.div variants={fadeUp}>
            <Card className="p-5">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Focus Time (minutes)</h3>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="focusGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <Tooltip content={<GlassTooltip />} cursor={{ stroke: '#7c3aed', strokeWidth: 1, strokeDasharray: '4 4' }} />
                  <Area type="monotone" dataKey="focus" stroke="#7c3aed" strokeWidth={2} fill="url(#focusGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          </motion.div>

          {/* Sessions Bar Chart */}
          <motion.div variants={fadeUp}>
            <Card className="p-5">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Sessions per Day</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <Tooltip content={<GlassTooltip />} cursor={{ fill: 'rgba(124, 58, 237, 0.08)' }} />
                  <Bar dataKey="sessions" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </motion.div>

          {/* Pie Chart */}
          <motion.div variants={fadeUp}>
            <Card className="p-5">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Focus Breakdown</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip content={<GlassTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-4 mt-2">
                {pieData.map((d, i) => (
                  <div key={d.name} className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">{d.name}</span>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        </div>
      )}
    </motion.div>
  )
}
