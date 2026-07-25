import { Outlet, NavLink, useLocation, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Sidebar from './Sidebar'
import { useAuthStore } from '../../stores/authStore'
import { useThemeStore } from '../../stores/themeStore'
import {
  FiHome, FiClock, FiCircle, FiBook, FiTrendingUp, FiSearch, FiMoon, FiSun
} from 'react-icons/fi'

const mobileNavItems = [
  { path: '/app', icon: FiHome, label: 'Home', end: true },
  { path: '/app/countdown', icon: FiClock, label: 'Timer' },
  { path: '/app/pomodoro', icon: FiCircle, label: 'Focus' },
  { path: '/app/planner', icon: FiBook, label: 'Planner' },
  { path: '/app/leaderboard', icon: FiTrendingUp, label: 'Ranks' },
]

/**
 * Main dashboard layout with minimal sidebar and top bar
 */
export default function DashboardLayout() {
  const location = useLocation()
  const { user } = useAuthStore()
  const { isDark, toggleTheme } = useThemeStore()

  return (
    <div className="flex min-h-screen bg-[#020617] relative z-0 selection:bg-primary/30">
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10 h-screen overflow-hidden">
        
        {/* Top Bar */}
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-6 shrink-0">
           {/* Brand Logo */}
           <div>
              <span className="text-xl font-bold text-white tracking-tight">ZenFocus</span>
           </div>

           {/* Right Actions */}
           <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer">
                 <FiClock className="w-4 h-4" />
              </div>
              <Link to="/app/profile">
                <div className="w-8 h-8 rounded-full border border-white/10 overflow-hidden cursor-pointer hover:border-primary transition-colors">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username || 'User'}`} alt="Profile" className="w-full h-full object-cover bg-primary/20" />
                </div>
              </Link>
           </div>
        </header>

        {/* Scrollable Page Content */}
        <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
          <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto h-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="h-full"
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#0f172a]/90 backdrop-blur-xl border-t border-white/5 z-50 px-2 py-2 pb-safe">
        <div className="flex items-center justify-around relative">
          {mobileNavItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/app' && location.pathname.startsWith(item.path));
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                className="relative flex flex-col items-center gap-1 px-4 py-2 transition-colors z-10"
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-white/10 rounded-xl -z-10"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <item.icon size={20} className={isActive ? 'text-white' : 'text-gray-500'} />
                <span className={`text-[10px] font-medium ${isActive ? 'text-white' : 'text-gray-500'}`}>
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </div>
      </nav>

    </div>
  )
}
