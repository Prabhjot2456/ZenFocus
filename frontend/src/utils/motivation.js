/**
 * Motivational messages engine for the AI Coach
 * Generates context-aware messages based on user activity
 */

const ENCOURAGEMENT = [
  "Great work! You're building momentum. 🚀",
  "Every focused minute counts. Keep pushing! 💪",
  "You're in the zone! Stay focused. 🎯",
  "Incredible discipline. Your future self will thank you. ⭐",
  "One step at a time. You're making progress! 📈",
  "Flow state activated. Keep riding this wave! 🌊",
  "Your dedication is inspiring. Keep it up! 🔥",
  "Small consistent actions create big results. 💎",
]

const TIME_WARNINGS = [
  "Only {time} left. Give it your all! ⏰",
  "{time} remaining. Stay focused and finish strong! 💥",
  "Almost there! {time} to go. You got this! 🎯",
  "Final stretch! {time} left. Power through! ⚡",
]

const BREAK_MESSAGES = [
  "Take a deep breath. You've earned this break. 🧘",
  "Rest is productive too. Recharge for the next session. ☕",
  "Great session! Take a moment to relax. 🌿",
  "Stretch, hydrate, and prepare for round two! 💧",
]

const STREAK_MESSAGES = [
  "You're on a {streak}-day streak! Incredible! 🔥",
  "{streak} days of consistency. You're unstoppable! 🏆",
  "Streak alert: {streak} days! Don't break the chain! ⛓️",
]

const ACHIEVEMENT_MESSAGES = [
  "Achievement unlocked! You're leveling up! 🏅",
  "New badge earned! Keep collecting! 🎖️",
  "You just hit a milestone! Celebrate this win! 🎉",
]

const MILESTONE_SESSIONS = [
  "That's {count} sessions completed! Outstanding! 📊",
  "{count} sessions done. You're building a habit! 🧠",
]

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

/**
 * Generate a motivational message based on context
 * @param {Object} context
 * @param {number} context.remainingSeconds - Seconds left in current timer
 * @param {number} context.totalSeconds - Total timer duration
 * @param {number} context.sessionsToday - Sessions completed today
 * @param {number} context.totalSessions - All-time sessions
 * @param {number} context.currentStreak - Current day streak
 * @param {boolean} context.isOnBreak - Whether user is on break
 * @param {boolean} context.justUnlocked - Whether achievement was just unlocked
 * @returns {Object} { message, type }
 */
export function generateMotivation(context = {}) {
  const {
    remainingSeconds = 0,
    totalSeconds = 0,
    sessionsToday = 0,
    totalSessions = 0,
    currentStreak = 0,
    isOnBreak = false,
    justUnlocked = false,
  } = context

  // Achievement just unlocked
  if (justUnlocked) {
    return { message: pickRandom(ACHIEVEMENT_MESSAGES), type: 'achievement' }
  }

  // On break
  if (isOnBreak) {
    return { message: pickRandom(BREAK_MESSAGES), type: 'break' }
  }

  // Time running low (less than 20% remaining)
  if (totalSeconds > 0 && remainingSeconds > 0) {
    const percentage = (remainingSeconds / totalSeconds) * 100
    if (percentage < 20) {
      const mins = Math.ceil(remainingSeconds / 60)
      const timeStr = mins > 1 ? `${mins} minutes` : '1 minute'
      const msg = pickRandom(TIME_WARNINGS).replace('{time}', timeStr)
      return { message: msg, type: 'warning' }
    }
  }

  // Streak celebration (every session, if streak > 1)
  if (currentStreak > 1 && Math.random() > 0.5) {
    const msg = pickRandom(STREAK_MESSAGES).replace('{streak}', currentStreak)
    return { message: msg, type: 'streak' }
  }

  // Session milestones
  if (totalSessions > 0 && totalSessions % 10 === 0) {
    const msg = pickRandom(MILESTONE_SESSIONS).replace('{count}', totalSessions)
    return { message: msg, type: 'milestone' }
  }

  // Default encouragement
  return { message: pickRandom(ENCOURAGEMENT), type: 'encouragement' }
}

/**
 * Get a tip based on time of day
 */
export function getDailyTip() {
  const hour = new Date().getHours()
  
  if (hour < 10) {
    return "Morning focus sessions are proven to be the most productive. Start strong! 🌅"
  }
  if (hour < 14) {
    return "You're in your peak productivity window. Make every minute count! ☀️"
  }
  if (hour < 18) {
    return "Afternoon slump? Try a 5-minute walk, then come back focused. 🚶"
  }
  if (hour < 22) {
    return "Evening sessions are great for review and reflection. Keep it up! 🌙"
  }
  return "Late night studying? Remember: quality over quantity. Rest well. 💤"
}
