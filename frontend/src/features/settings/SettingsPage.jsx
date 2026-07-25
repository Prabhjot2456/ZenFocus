import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import { useSettingsStore } from '../../stores/settingsStore'
import { useThemeStore } from '../../stores/themeStore'
import { useToastStore } from '../../stores/toastStore'
import { useAuthStore } from '../../stores/authStore'
import { FiMoon, FiSun, FiBell, FiVolume2, FiGlobe, FiTrash2, FiDownload, FiUpload, FiCloud } from 'react-icons/fi'

/** Reusable toggle switch */
function Toggle({ enabled, onChange }) {
  return (
    <button onClick={onChange}
      className={`relative w-11 h-6 rounded-full transition-colors border ${enabled ? 'bg-primary/20 border-primary shadow-[0_0_8px_rgba(124,58,237,0.5)]' : 'bg-white/5 border-white/10'}`}>
      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${enabled ? 'left-6' : 'left-1'}`} />
    </button>
  )
}

export default function SettingsPage() {
  const settings = useSettingsStore()
  const { isDark, toggleTheme } = useThemeStore()
  const { addToast } = useToastStore()
  const { isAuthenticated, user, lastSynced, syncToServer } = useAuthStore()
  const [showResetConfirm, setShowResetConfirm] = useState(false)

  const updateSetting = (key, value) => {
    settings.updateSetting(key, value)
  }

  const exportData = () => {
    const data = {}
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key.startsWith('zenfocus-')) data[key] = localStorage.getItem(key)
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'zenfocus-backup.json'; a.click()
    URL.revokeObjectURL(url)
    addToast('Data exported successfully', 'success')
  }

  const importData = () => {
    const input = document.createElement('input')
    input.type = 'file'; input.accept = '.json'
    input.onchange = (e) => {
      const file = e.target.files[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target.result)
          Object.entries(data).forEach(([key, value]) => localStorage.setItem(key, value))
          addToast('Data imported. Refresh the page to apply.', 'success')
        } catch { addToast('Invalid file format', 'error') }
      }
      reader.readAsText(file)
    }
    input.click()
  }

  const resetAll = () => {
    Object.keys(localStorage).filter(k => k.startsWith('zenfocus-')).forEach(k => localStorage.removeItem(k))
    addToast('All data reset. Refreshing...', 'info')
    setTimeout(() => window.location.reload(), 1000)
  }

  const formatLastSynced = (timestamp) => {
    if (!timestamp) return 'Never'
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now - date
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)
    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`
    if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`
    if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const handleSync = async () => {
    try {
      await syncToServer()
      addToast('Data synced successfully', 'success')
    } catch {
      addToast('Sync failed. Please try again.', 'error')
    }
  }

  const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }

  return (
    <motion.div initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.08 } } }} className="space-y-6 max-w-2xl">
      <motion.div variants={fadeUp}>
        <h1 className="text-2xl md:text-3xl font-bold text-white">Settings</h1>
        <p className="text-gray-400 mt-1">Customize your experience</p>
      </motion.div>

      {/* Appearance */}
      <motion.div variants={fadeUp}>
        <Card className="p-5 border-white/5 bg-[#0f172a]/80 backdrop-blur-xl">
          <div className="flex items-center gap-3 mb-4">
            {isDark ? <FiMoon size={20} className="text-primary" /> : <FiSun size={20} className="text-primary" />}
            <div>
              <h3 className="font-semibold text-white">Appearance</h3>
              <p className="text-sm text-gray-400">Choose your theme</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Dark Mode</span>
              <Toggle enabled={isDark} onChange={toggleTheme} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Theme Vibe</span>
              <select 
                value={useThemeStore().vibe} 
                onChange={(e) => useThemeStore.getState().setVibe(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-[#1e293b] border border-white/10 text-sm text-white focus:outline-none"
              >
                <option value="cyberpunk">Cyberpunk Neon</option>
                <option value="ocean">Deep Ocean</option>
                <option value="forest">Forest Zen</option>
                <option value="sunset">Sunset Glow</option>
              </select>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Notifications */}
      <motion.div variants={fadeUp}>
        <Card className="p-5 border-white/5 bg-[#0f172a]/80 backdrop-blur-xl">
          <div className="flex items-center gap-3 mb-4">
            <FiBell size={20} className="text-primary" />
            <div>
              <h3 className="font-semibold text-white">Notifications</h3>
              <p className="text-sm text-gray-400">Alert preferences</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Enable Notifications</span>
              <Toggle enabled={settings.notifications} onChange={() => updateSetting('notifications', !settings.notifications)} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Sound</span>
              <select value={settings.sound} onChange={(e) => updateSetting('sound', e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-[#1e293b] border border-white/10 text-sm text-white focus:outline-none">
                <option value="default">Default</option>
                <option value="chime">Chime</option>
                <option value="bell">Bell</option>
                <option value="none">None</option>
              </select>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Volume */}
      <motion.div variants={fadeUp}>
        <Card className="p-5 border-white/5 bg-[#0f172a]/80 backdrop-blur-xl">
          <div className="flex items-center gap-3 mb-4">
            <FiVolume2 size={20} className="text-primary" />
            <div>
              <h3 className="font-semibold text-white">Sound</h3>
              <p className="text-sm text-gray-400">Volume control</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-400 w-12">{settings.volume}%</span>
            <input type="range" min="0" max="100" value={settings.volume}
              onChange={(e) => updateSetting('volume', +e.target.value)}
              className="flex-1 accent-primary" />
          </div>
        </Card>
      </motion.div>



      {/* Language */}
      <motion.div variants={fadeUp}>
        <Card className="p-5 border-white/5 bg-[#0f172a]/80 backdrop-blur-xl">
          <div className="flex items-center gap-3 mb-4">
            <FiGlobe size={20} className="text-primary" />
            <div>
              <h3 className="font-semibold text-white">Language</h3>
              <p className="text-sm text-gray-400">Interface language</p>
            </div>
          </div>
          <select value={settings.language} onChange={(e) => updateSetting('language', e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[#1e293b] border border-white/10 text-sm text-white focus:outline-none">
            <option value="en">English</option>
          </select>
        </Card>
      </motion.div>

      {/* Cloud Sync */}
      <motion.div variants={fadeUp}>
        <Card className="p-5 border-white/5 bg-[#0f172a]/80 backdrop-blur-xl">
          <div className="flex items-center gap-3 mb-4">
            <FiCloud size={20} className="text-primary" />
            <div>
              <h3 className="font-semibold text-white">Cloud Sync</h3>
              <p className="text-sm text-gray-400">Sync your data across devices</p>
            </div>
          </div>
          {!isAuthenticated ? (
            <div className="space-y-3">
              <p className="text-sm text-gray-400">Sign in to sync your data to the cloud</p>
              <Link to="/auth"
                className="inline-flex items-center justify-center w-full px-4 py-2.5 rounded-lg text-sm font-medium text-white bg-primary/20 hover:bg-primary/30 border border-primary/50 shadow-[0_0_15px_rgba(124,58,237,0.3)] transition-all">
                Sign In to Sync
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Account</span>
                <span className="text-sm font-medium text-white">{user?.email}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Last Synced</span>
                <span className="text-sm text-gray-500">{formatLastSynced(lastSynced)}</span>
              </div>
              <Button variant="secondary" onClick={handleSync} icon={<FiCloud />} className="w-full">Sync Now</Button>
            </div>
          )}
        </Card>
      </motion.div>

      {/* Data Management */}
      <motion.div variants={fadeUp}>
        <Card className="p-5 border-white/5 bg-[#0f172a]/80 backdrop-blur-xl">
          <div className="flex items-center gap-3 mb-4">
            <FiDownload size={20} className="text-primary" />
            <div>
              <h3 className="font-semibold text-white">Data Management</h3>
              <p className="text-sm text-gray-400">Export, import, or reset data</p>
            </div>
          </div>
          <div className="space-y-3">
            <Button variant="secondary" onClick={exportData} icon={<FiDownload />} className="w-full">Export Data</Button>
            <Button variant="secondary" onClick={importData} icon={<FiUpload />} className="w-full">Import Data</Button>
            {!showResetConfirm ? (
              <Button variant="danger" onClick={() => setShowResetConfirm(true)} icon={<FiTrash2 />} className="w-full">Reset All Data</Button>
            ) : (
              <div className="flex gap-2">
                <Button variant="danger" onClick={resetAll} className="flex-1">Confirm Reset</Button>
                <Button variant="secondary" onClick={() => setShowResetConfirm(false)} className="flex-1">Cancel</Button>
              </div>
            )}
          </div>
        </Card>
      </motion.div>
    </motion.div>
  )
}
