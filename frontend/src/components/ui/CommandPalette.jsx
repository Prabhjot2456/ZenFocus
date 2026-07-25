/**
 * CommandPalette Component
 * Spotlight-style command palette triggered by Ctrl+K.
 * Allows quick navigation, theme toggle, and action execution.
 *
 * Dependencies:
 *  - react-router-dom (useNavigate)
 *  - themeStore (toggle dark mode)
 *  - react-icons/fi (command icons)
 */
import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useThemeStore } from '../../stores/themeStore'
import {
  FiSearch, FiHome, FiClock, FiCircle, FiBook, FiBarChart2,
  FiAward, FiFileText, FiSettings, FiSun, FiMoon, FiPlay, FiUser,
} from 'react-icons/fi'

// ── Command definitions ─────────────────────────────────────────────────
const buildCommands = (navigate, toggleTheme, isDark) => [
  { id: 'dashboard',    label: 'Navigate to Dashboard',    icon: FiHome,      action: () => navigate('/app') },
  { id: 'countdown',    label: 'Navigate to Countdown',    icon: FiClock,     action: () => navigate('/app/countdown') },
  { id: 'pomodoro',     label: 'Navigate to Pomodoro',     icon: FiCircle,    action: () => navigate('/app/pomodoro') },
  { id: 'planner',      label: 'Navigate to Planner',      icon: FiBook,      action: () => navigate('/app/planner') },
  { id: 'analytics',    label: 'Navigate to Analytics',    icon: FiBarChart2, action: () => navigate('/app/analytics') },
  { id: 'achievements', label: 'Navigate to Achievements', icon: FiAward,     action: () => navigate('/app/achievements') },
  { id: 'reports',      label: 'Navigate to Reports',      icon: FiFileText,  action: () => navigate('/app/reports') },
  { id: 'settings',     label: 'Navigate to Settings',     icon: FiSettings,  action: () => navigate('/app/settings') },
  { id: 'leaderboard',  label: 'Navigate to Leaderboard',  icon: FiBarChart2, action: () => navigate('/app/leaderboard') },
  { id: 'profile',      label: 'Navigate to Profile',      icon: FiUser,      action: () => navigate('/app/profile') },
  { id: 'theme',        label: `Toggle Theme (${isDark ? 'Light' : 'Dark'})`, icon: isDark ? FiSun : FiMoon, action: toggleTheme },
  { id: 'start-pomo',   label: 'Start Pomodoro',           icon: FiPlay,      action: () => navigate('/app/pomodoro') },
]

export default function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef(null)
  const navigate = useNavigate()
  const { isDark, toggleTheme } = useThemeStore()

  // Memoise commands so they rebuild only when deps change
  const commands = useMemo(
    () => buildCommands(navigate, toggleTheme, isDark),
    [navigate, toggleTheme, isDark]
  )

  // Filter commands by search query
  const filtered = useMemo(
    () =>
      commands.filter((cmd) =>
        cmd.label.toLowerCase().includes(search.toLowerCase())
      ),
    [commands, search]
  )

  // Reset selection when filter changes
  useEffect(() => setSelectedIndex(0), [filtered.length])

  // ── Ctrl+K listener ─────────────────────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setIsOpen((prev) => !prev)
        setSearch('')
      }
      // Escape closes
      if (e.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // Auto-focus the search input when opening
  useEffect(() => {
    if (isOpen) inputRef.current?.focus()
  }, [isOpen])

  // ── Keyboard nav inside the palette ─────────────────────────────────
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((i) => (i + 1) % filtered.length)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((i) => (i - 1 + filtered.length) % filtered.length)
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        filtered[selectedIndex].action()
        setIsOpen(false)
      }
    },
    [filtered, selectedIndex]
  )

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="cmd-backdrop"
          className="fixed inset-0 z-[60] flex items-start justify-center pt-[15vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            className="relative w-full max-w-lg bg-[#0f172a]/95 backdrop-blur-xl border border-white/10
                       rounded-2xl shadow-2xl shadow-black/50 overflow-hidden"
            onKeyDown={handleKeyDown}
          >
            {/* Search input */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10">
              <FiSearch className="text-gray-400 shrink-0" size={20} />
              <input
                ref={inputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Type a command or search..."
                className="flex-1 bg-transparent text-sm text-white
                           placeholder-gray-500 outline-none"
              />
              <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 text-[11px]
                              font-medium text-gray-400 bg-white/5 border border-white/10 rounded">
                ESC
              </kbd>
            </div>

            {/* Command list */}
            <div className="max-h-72 overflow-y-auto py-2">
              {filtered.length === 0 && (
                <p className="px-4 py-6 text-center text-sm text-gray-400">
                  No commands found
                </p>
              )}
              {filtered.map((cmd, i) => {
                const Icon = cmd.icon
                return (
                  <button
                    key={cmd.id}
                    onClick={() => {
                      cmd.action()
                      setIsOpen(false)
                    }}
                    onMouseEnter={() => setSelectedIndex(i)}
                    className={`
                      w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors cursor-pointer
                      ${i === selectedIndex
                        ? 'bg-primary/10 text-primary'
                        : 'text-gray-300 hover:bg-white/5'}
                    `}
                  >
                    <Icon size={18} className="shrink-0" />
                    <span>{cmd.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Footer hint */}
            <div className="px-4 py-2 border-t border-white/10
                            flex items-center gap-4 text-[11px] text-gray-500">
              <span>↑↓ Navigate</span>
              <span>↵ Select</span>
              <span>Esc Close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
