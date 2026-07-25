import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { useThemeStore } from './stores/themeStore'
import { useAuthStore } from './stores/authStore'
import { useEffect } from 'react'
import LandingPage from './features/landing/LandingPage'
import AuthPage from './features/auth/AuthPage'
import DashboardLayout from './components/layout/DashboardLayout'
import DashboardHome from './features/dashboard/DashboardHome'
import CountdownPage from './features/countdown/CountdownPage'
import PomodoroPage from './features/pomodoro/PomodoroPage'
import PlannerPage from './features/planner/PlannerPage'
import AnalyticsPage from './features/analytics/AnalyticsPage'
import AchievementsPage from './features/achievements/AchievementsPage'
import ReportsPage from './features/reports/ReportsPage'
import SettingsPage from './features/settings/SettingsPage'
import ProfilePage from './features/profile/ProfilePage'
import LeaderboardPage from './features/leaderboard/LeaderboardPage'
import ToastContainer from './components/ui/ToastContainer'
import CommandPalette from './components/ui/CommandPalette'


import MeshGradient from './components/ui/MeshGradient'

function App() {
  const { isDark, vibe } = useThemeStore()
  const { isAuthenticated, checkAuth, syncToServer } = useAuthStore()

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    document.documentElement.setAttribute('data-theme', vibe || 'cyberpunk')
  }, [isDark, vibe])

  // Initial auth check
  useEffect(() => {
    checkAuth()
  }, [])



  // Auto-sync every 5 minutes when authenticated
  useEffect(() => {
    if (!isAuthenticated) return
    const interval = setInterval(() => {
      syncToServer()
    }, 5 * 60 * 1000)
    // Also sync on first mount
    syncToServer()
    return () => clearInterval(interval)
  }, [isAuthenticated])

  return (
    <Router>
      <div className={`min-h-screen ${isDark ? 'dark' : ''}`}>
        <MeshGradient />
        <div className="relative z-10">
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/auth" element={isAuthenticated ? <Navigate to="/app" replace /> : <AuthPage />} />
              <Route path="/app" element={<DashboardLayout />}>
                <Route index element={<DashboardHome />} />
                <Route path="countdown" element={<CountdownPage />} />
                <Route path="pomodoro" element={<PomodoroPage />} />
                <Route path="planner" element={<PlannerPage />} />
                <Route path="analytics" element={<AnalyticsPage />} />
                <Route path="achievements" element={<AchievementsPage />} />
                <Route path="reports" element={<ReportsPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="leaderboard" element={<LeaderboardPage />} />
              </Route>
            </Routes>
          </AnimatePresence>
          <ToastContainer />
          <CommandPalette />
        </div>
      </div>
    </Router>
  )
}



export default App;
