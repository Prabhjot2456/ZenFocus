/**
 * Format milliseconds into days, hours, minutes, seconds
 */
export function formatTime(ms) {
  if (ms <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 }
  
  const totalSeconds = Math.floor(ms / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return { days, hours, minutes, seconds }
}

/**
 * Format seconds into MM:SS or HH:MM:SS
 */
export function formatTimerDisplay(totalSeconds) {
  if (totalSeconds <= 0) return '00:00'
  
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
  }
  return `${pad(minutes)}:${pad(seconds)}`
}

/**
 * Pad a number with leading zero
 */
export function pad(num) {
  return String(num).padStart(2, '0')
}

/**
 * Generate a unique ID
 */
export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
}

/**
 * Format a date to readable string
 */
export function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

/**
 * Format duration in hours/minutes
 */
export function formatDuration(minutes) {
  if (minutes < 60) return `${minutes}m`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m > 0 ? `${h}h ${m}m` : `${h}h`
}

/**
 * Get color based on time remaining percentage
 */
export function getTimeColor(percentage) {
  if (percentage > 50) return '#10B981' // green
  if (percentage > 20) return '#F59E0B' // yellow
  return '#EF4444' // red
}

/**
 * Calculate streak from array of dates
 */
export function calculateStreak(dates) {
  if (!dates || dates.length === 0) return 0
  
  const sorted = [...dates].sort((a, b) => new Date(b) - new Date(a))
  let streak = 1
  
  for (let i = 0; i < sorted.length - 1; i++) {
    const current = new Date(sorted[i])
    const prev = new Date(sorted[i + 1])
    const diffDays = Math.floor((current - prev) / (1000 * 60 * 60 * 24))
    
    if (diffDays === 1) {
      streak++
    } else {
      break
    }
  }
  
  return streak
}

/**
 * Get greeting based on time of day
 */
export function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good Morning'
  if (hour < 17) return 'Good Afternoon'
  return 'Good Evening'
}

/**
 * Debounce function
 */
export function debounce(fn, ms) {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), ms)
  }
}
