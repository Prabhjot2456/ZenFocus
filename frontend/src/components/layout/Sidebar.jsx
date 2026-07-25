import { NavLink, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '../../stores/authStore'
import {
  FiHome, FiClock, FiCircle, FiBook, FiBarChart2,
  FiAward, FiFileText, FiSettings, FiUser, FiTrendingUp, FiLogOut
} from 'react-icons/fi'

const navItems = [
  { path: '/app', icon: FiHome, end: true },
  { path: '/app/countdown', icon: FiClock },
  { path: '/app/pomodoro', icon: FiCircle },
  { path: '/app/planner', icon: FiBook },
  { path: '/app/analytics', icon: FiBarChart2 },
  { path: '/app/achievements', icon: FiAward },
  { path: '/app/leaderboard', icon: FiTrendingUp },
  { path: '/app/reports', icon: FiFileText },
  { path: '/app/settings', icon: FiSettings },
  { path: '/app/profile', icon: FiUser },
]

/**
 * Minimal sidebar navigation matching Cryptox aesthetic
 */
export default function Sidebar() {
  const logout = useAuthStore(state => state.logout)
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/auth')
  }

  return (
    <motion.aside
      className="hidden md:flex flex-col w-16 h-screen bg-[#020617] border-r border-white/5 sticky top-0 overflow-hidden z-30"
    >
      {/* Logo */}
      <div className="flex items-center justify-center p-4 border-b border-white/5">
        <span className="text-xl font-bold text-white flex items-center justify-center w-8 h-8 rounded-lg bg-primary/20">
          <span className="text-primary text-sm font-black">Z</span>
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 flex flex-col items-center space-y-3 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-300 ${
                isActive
                  ? 'bg-white/10 text-white shadow-[0_0_15px_rgba(255,255,255,0.1)]'
                  : 'text-gray-500 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <item.icon size={18} />
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 flex justify-center border-t border-white/5">
        <button
          onClick={handleLogout}
          className="flex items-center justify-center w-10 h-10 rounded-xl text-gray-500 hover:bg-white/5 hover:text-red-500 transition-all duration-300"
          title="Logout"
        >
          <FiLogOut size={18} />
        </button>
      </div>
    </motion.aside>
  )
}
