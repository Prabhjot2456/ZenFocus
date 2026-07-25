import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import ProgressRing from '../../components/ui/ProgressRing'
import { usePomodoroStore } from '../../stores/pomodoroStore'
import { useAnalyticsStore } from '../../stores/analyticsStore'
import { useAchievementStore } from '../../stores/achievementStore'
import { formatTimerDisplay } from '../../utils/helpers'
import { generateMotivation } from '../../utils/motivation'
import { FiPlay, FiPause, FiRotateCcw, FiSkipForward, FiCoffee, FiZap, FiTrendingUp } from 'react-icons/fi'

const MODES = [
  { id: '25/5', label: '25/5', work: 25, break: 5 },
  { id: '50/10', label: '50/10', work: 50, break: 10 },
  { id: '90/20', label: '90/20', work: 90, break: 20 },
  { id: 'custom', label: 'Custom', work: 25, break: 5 },
]

export default function PomodoroPage() {
  const {
    mode, isRunning, isPaused, isBreak, remainingSeconds, totalSeconds,
    sessionsCompleted, totalSessions, dailyGoal, streak,
    autoStartBreak, autoStartFocus, customWork, customBreak,
    startFocus, startBreak, pause, resume, reset, tick,
    setMode, setCustomTimes, completeSession, setDailyGoal,
  } = usePomodoroStore()
  const { logSession, getDailyTotal, getTotalHours } = useAnalyticsStore()
  const { checkAndUnlock, achievements } = useAchievementStore()

  const [motivation, setMotivation] = useState({ message: '', type: '' })
  const [localCustomWork, setLocalCustomWork] = useState(customWork || 25)
  const [localCustomBreak, setLocalCustomBreak] = useState(customBreak || 5)
  const todayMinutes = getDailyTotal()

  // Timer tick
  useEffect(() => {
    if (!isRunning || isPaused) return
    const interval = setInterval(() => tick(), 1000)
    return () => clearInterval(interval)
  }, [isRunning, isPaused, tick])

  // Catch up when tab becomes visible again (browser throttles setInterval in background tabs)
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && isRunning && !isPaused) {
        tick()
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [isRunning, isPaused, tick])

  // Handle session completion
  // tick() keeps isRunning=true when reaching 0, so we can detect it here
  useEffect(() => {
    if (remainingSeconds === 0 && isRunning && !isPaused) {
      // Stop the timer first
      usePomodoroStore.setState({ isRunning: false, isPaused: false })

      if (!isBreak) {
        // Complete focus session
        completeSession()
        const workMins = Math.round(totalSeconds / 60)
        logSession({ duration: workMins, type: 'pomodoro' })

        // Trigger achievement checks
        const newTotal = totalSessions + 1
        const currentStreak = usePomodoroStore.getState().streak
        checkAndUnlock('first_session', newTotal)
        checkAndUnlock('ten_sessions', newTotal)
        checkAndUnlock('fifty_sessions', newTotal)
        checkAndUnlock('hundred_sessions', newTotal)
        checkAndUnlock('week_streak', currentStreak)
        checkAndUnlock('month_streak', currentStreak)
        checkAndUnlock('hundred_hours', getTotalHours())
        // productivity_master: count how many others are unlocked
        const unlockedCount = useAchievementStore.getState().achievements.filter(a => a.isUnlocked).length
        checkAndUnlock('productivity_master', unlockedCount)

        if (autoStartBreak) {
          setTimeout(() => startBreak(), 500)
        } else {
          reset()
        }
      } else {
        if (autoStartFocus) {
          setTimeout(() => startFocus(), 500)
        } else {
          reset()
        }
      }
    }
  }, [remainingSeconds, isRunning])

  // Refresh motivation
  useEffect(() => {
    const update = () => {
      setMotivation(generateMotivation({
        remainingSeconds, totalSeconds, sessionsToday: sessionsCompleted,
        totalSessions, currentStreak: streak, isOnBreak: isBreak,
      }))
    }
    update()
    const interval = setInterval(update, 30000)
    return () => clearInterval(interval)
  }, [sessionsCompleted, isBreak])

  const percentage = totalSeconds > 0 ? ((totalSeconds - remainingSeconds) / totalSeconds) * 100 : 0

  const handleModeChange = (m) => {
    setMode(m.id)
    if (m.id === 'custom') {
      setCustomTimes(localCustomWork, localCustomBreak)
    }
    reset()
  }

  const handleSkip = () => {
    if (isBreak) {
      startFocus()
    } else {
      startBreak()
    }
  }

  const handlePlayPause = () => {
    if (isPaused) {
      resume()
    } else if (!isRunning) {
      isBreak ? startBreak() : startFocus()
    } else {
      pause()
    }
  }

  const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }
  const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }

  return (
    <motion.div variants={stagger} initial="hidden" animate="visible" className="max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <motion.div variants={fadeUp} className="text-center">
        <h1 className="text-2xl md:text-3xl font-bold text-white">Pomodoro Timer</h1>
        <p className="text-gray-400 mt-1">Stay focused, take breaks, repeat</p>
      </motion.div>

      {/* Mode Selector */}
      <motion.div variants={fadeUp} className="flex justify-center gap-2 flex-wrap">
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => handleModeChange(m)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
              mode === m.id
                ? 'bg-primary/20 text-white border-primary/50 shadow-[0_0_15px_rgba(124,58,237,0.3)]'
                : 'bg-white/5 border-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            {m.label}
          </button>
        ))}
      </motion.div>

      {/* Custom inputs */}
      {mode === 'custom' && (
        <motion.div variants={fadeUp} className="flex justify-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-500 dark:text-gray-400">Work:</label>
            <input
              type="number" min="1" max="180" value={localCustomWork}
              onChange={(e) => {
                setLocalCustomWork(+e.target.value)
                setCustomTimes(+e.target.value, localCustomBreak)
              }}
              className="w-16 px-2 py-1 rounded-lg bg-gray-100 dark:bg-dark-card border border-gray-200 dark:border-dark-border text-center text-sm text-gray-900 dark:text-white"
            />
            <span className="text-xs text-gray-400">min</span>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-500 dark:text-gray-400">Break:</label>
            <input
              type="number" min="1" max="60" value={localCustomBreak}
              onChange={(e) => {
                setLocalCustomBreak(+e.target.value)
                setCustomTimes(localCustomWork, +e.target.value)
              }}
              className="w-16 px-2 py-1 rounded-lg bg-[#1e293b] border border-white/10 text-center text-sm text-white"
            />
            <span className="text-xs text-gray-400">min</span>
          </div>
        </motion.div>
      )}

      {/* Timer Display */}
      <motion.div variants={fadeUp} className="flex flex-col items-center">
        <div className={`relative ${isRunning && !isPaused ? 'animate-pulse' : ''}`} style={{ animationDuration: '3s' }}>
          <ProgressRing
            percentage={percentage}
            size={280}
            strokeWidth={12}
            color={isBreak ? '#06B6D4' : '#7C3AED'}
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl md:text-6xl font-bold font-mono text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
              {formatTimerDisplay(remainingSeconds)}
            </span>
            <div className={`flex items-center gap-1.5 mt-2 ${isBreak ? 'text-accent' : 'text-primary'}`}>
              {isBreak ? <FiCoffee size={16} /> : <FiZap size={16} />}
              <span className="text-sm font-semibold uppercase tracking-wider">
                {isBreak ? 'Break' : 'Focus'}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Controls */}
      <motion.div variants={fadeUp} className="flex justify-center gap-3">
        <Button variant="primary" size="lg" onClick={handlePlayPause}
          icon={isRunning && !isPaused ? <FiPause /> : <FiPlay />}>
          {isRunning && !isPaused ? 'Pause' : isRunning ? 'Resume' : 'Start'}
        </Button>
        <Button variant="secondary" onClick={() => reset()} icon={<FiRotateCcw />}>Reset</Button>
        <Button variant="ghost" onClick={handleSkip} icon={<FiSkipForward />}>Skip</Button>
      </motion.div>

      {/* Session Info Cards */}
      <motion.div variants={fadeUp} className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="p-4 text-center border-white/5 bg-[#0f172a]/80 backdrop-blur-xl">
          <p className="text-2xl font-bold text-white">{sessionsCompleted}/{dailyGoal}</p>
          <p className="text-xs text-gray-500 mt-1">Today&apos;s Sessions</p>
          <div className="w-full bg-white/5 rounded-full h-1.5 mt-2 overflow-hidden">
            <div className="h-full rounded-full bg-primary transition-all drop-shadow-[0_0_5px_rgba(124,58,237,0.8)]" style={{ width: `${Math.min((sessionsCompleted / dailyGoal) * 100, 100)}%` }} />
          </div>
        </Card>
        <Card className="p-4 text-center border-white/5 bg-[#0f172a]/80 backdrop-blur-xl">
          <p className="text-2xl font-bold text-white">{totalSessions}</p>
          <p className="text-xs text-gray-500 mt-1">Total Sessions</p>
        </Card>
        <Card className="p-4 text-center border-white/5 bg-[#0f172a]/80 backdrop-blur-xl">
          <p className="text-2xl font-bold text-white">{streak} 🔥</p>
          <p className="text-xs text-gray-500 mt-1">Day Streak</p>
        </Card>
        <Card className="p-4 text-center border-white/5 bg-[#0f172a]/80 backdrop-blur-xl">
          <p className="text-2xl font-bold text-white">
            {todayMinutes >= 60 ? `${Math.floor(todayMinutes / 60)}h` : `${todayMinutes}m`}
          </p>
          <p className="text-xs text-gray-500 mt-1">Focus Today</p>
        </Card>
      </motion.div>

      {/* Settings */}
      <motion.div variants={fadeUp}>
        <Card className="p-4 border-white/5 bg-[#0f172a]/80 backdrop-blur-xl">
          <h3 className="font-semibold text-sm text-white mb-3">Settings</h3>
          <div className="space-y-3">
            <label className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Auto-start breaks</span>
              <button
                onClick={() => usePomodoroStore.setState({ autoStartBreak: !autoStartBreak })}
                className={`w-10 h-6 rounded-full transition-colors border ${autoStartBreak ? 'bg-primary/20 border-primary shadow-[0_0_8px_rgba(124,58,237,0.5)]' : 'bg-white/5 border-white/10'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white shadow transform transition-transform mx-1 ${autoStartBreak ? 'translate-x-4' : ''}`} />
              </button>
            </label>
            <label className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Auto-start focus</span>
              <button
                onClick={() => usePomodoroStore.setState({ autoStartFocus: !autoStartFocus })}
                className={`w-10 h-6 rounded-full transition-colors border ${autoStartFocus ? 'bg-primary/20 border-primary shadow-[0_0_8px_rgba(124,58,237,0.5)]' : 'bg-white/5 border-white/10'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white shadow transform transition-transform mx-1 ${autoStartFocus ? 'translate-x-4' : ''}`} />
              </button>
            </label>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Daily goal</span>
              <input
                type="number" min="1" max="20" value={dailyGoal}
                onChange={(e) => setDailyGoal(+e.target.value)}
                className="w-16 px-2 py-1 rounded-lg bg-[#1e293b] border border-white/10 text-center text-sm text-white focus:outline-none focus:border-white/20"
              />
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Motivation */}
      {motivation.message && (
        <motion.div variants={fadeUp}>
          <Card className="p-4 text-center border-primary/20 bg-primary/5">
            <div className="flex items-center justify-center gap-2 text-primary mb-1">
              <FiTrendingUp size={14} />
              <span className="text-xs font-semibold uppercase tracking-wider">AI Coach</span>
            </div>
            <p className="text-sm text-gray-300">{motivation.message}</p>
          </Card>
        </motion.div>
      )}
    </motion.div>
  )
}
