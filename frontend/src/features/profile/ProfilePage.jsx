import { useState } from 'react'
import { motion } from 'framer-motion'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
// Removed useProfileStore
import { useAnalyticsStore } from '../../stores/analyticsStore'
import { usePomodoroStore } from '../../stores/pomodoroStore'
import { useAchievementStore } from '../../stores/achievementStore'
import { formatDate } from '../../utils/helpers'
import { useAuthStore } from '../../stores/authStore'
import { FiUser, FiEdit2, FiCalendar, FiClock, FiAward, FiTrendingUp, FiSave, FiLogOut } from 'react-icons/fi'

const AVATARS = ['🧑‍💻', '👨‍🎓', '👩‍🎓', '🦊', '🐱', '🚀', '🎯', '💡']

export default function ProfilePage() {
  const { user: authUser, updateProfile } = useAuthStore()
  // Default values if authUser is somehow missing
  const name = authUser?.username || 'User'
  const avatar = authUser?.avatar || '🧑‍💻'
  const bio = authUser?.bio || ''
  const joinedAt = authUser?.created_at || new Date().toISOString()

  const { getTotalHours } = useAnalyticsStore()
  const { totalSessions, streak } = usePomodoroStore()
  const { achievements } = useAchievementStore()

  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState(name)
  const [editBio, setEditBio] = useState(bio || '')
  const [editAvatar, setEditAvatar] = useState(avatar)

  const unlockedCount = achievements.filter(a => a.isUnlocked).length
  const totalHours = getTotalHours()

  const handleSave = async () => {
    await updateProfile({ username: editName, bio: editBio, avatar: editAvatar })
    setEditing(false)
  }

  const stats = [
    { icon: FiClock, label: 'Total Hours', value: `${totalHours.toFixed(1)}h`, color: 'text-primary' },
    { icon: FiTrendingUp, label: 'Sessions', value: totalSessions, color: 'text-accent' },
    { icon: FiAward, label: 'Badges', value: unlockedCount, color: 'text-warning' },
    { icon: FiTrendingUp, label: 'Streak', value: `${streak} 🔥`, color: 'text-success' },
  ]

  const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }

  return (
    <motion.div initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.08 } } }} className="space-y-6 max-w-2xl">
      <motion.div variants={fadeUp}>
        <h1 className="text-2xl md:text-3xl font-bold text-white">Profile</h1>
        <p className="text-gray-400 mt-1">Manage your account</p>
      </motion.div>

      {/* Profile Card */}
      <motion.div variants={fadeUp}>
        <Card className="p-6 border-white/5 bg-[#0f172a]/80 backdrop-blur-xl">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-primary/20 border border-primary/50 shadow-[0_0_15px_rgba(124,58,237,0.3)] flex items-center justify-center text-3xl overflow-hidden shrink-0">
                {editing ? editAvatar : (
                  avatar.startsWith('http') ? (
                    <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    avatar
                  )
                )}
              </div>
              <div>
                {editing ? (
                  <Input value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="Your name" className="mb-1" />
                ) : (
                  <h2 className="text-xl font-bold text-white">{name}</h2>
                )}
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <FiCalendar size={12} />
                  <span>Joined {formatDate(joinedAt || new Date())}</span>
                </div>
              </div>
            </div>
            {!editing ? (
              <Button variant="ghost" onClick={() => setEditing(true)} icon={<FiEdit2 />}>Edit</Button>
            ) : (
              <Button variant="primary" onClick={handleSave} icon={<FiSave />}>Save</Button>
            )}
          </div>

          {/* Avatar Selector (edit mode) */}
          {editing && (
            <div className="mb-4">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">Choose Avatar</label>
              <div className="flex gap-2 flex-wrap">
                {AVATARS.map(a => (
                  <button key={a} onClick={() => setEditAvatar(a)}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl transition-all border ${editAvatar === a ? 'bg-primary/20 border-primary scale-110 shadow-[0_0_10px_rgba(124,58,237,0.5)]' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>
                    {a}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Bio */}
          {editing ? (
            <textarea
              value={editBio} onChange={(e) => setEditBio(e.target.value)}
              placeholder="Write a short bio..."
              className="w-full px-4 py-3 rounded-xl bg-[#1e293b] border border-white/10 text-sm text-white resize-none h-20 focus:outline-none focus:border-white/20"
            />
          ) : (
            bio && <p className="text-sm text-gray-400">{bio}</p>
          )}
        </Card>
      </motion.div>

      {/* Stats */}
      <motion.div variants={fadeUp} className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {stats.map((s, i) => (
          <Card key={i} className="p-4 text-center border-white/5 bg-[#0f172a]/80 backdrop-blur-xl">
            <s.icon size={20} className={`mx-auto mb-2 ${s.color}`} />
            <p className="text-xl font-bold text-white">{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </Card>
        ))}
      </motion.div>

      {/* Activity Summary */}
      <motion.div variants={fadeUp}>
        <Card className="p-5 border-white/5 bg-[#0f172a]/80 backdrop-blur-xl">
          <h3 className="font-semibold text-white mb-3">Activity Summary</h3>
          <div className="space-y-2 text-sm text-gray-400">
            <p>📊 You&apos;ve completed <strong className="text-white">{totalSessions}</strong> focus sessions.</p>
            <p>⏱️ Total focus time: <strong className="text-white">{totalHours.toFixed(1)} hours</strong>.</p>
            <p>🏅 Earned <strong className="text-white">{unlockedCount}</strong> achievement badges.</p>
            {streak > 0 && <p>🔥 Current streak: <strong className="text-white">{streak} days</strong>!</p>}
          </div>
        </Card>
      </motion.div>

      {/* Logout Button */}
      <motion.div variants={fadeUp} className="flex justify-end pt-4">
        <Button variant="danger" onClick={() => {
           useAuthStore.getState().logout()
           window.location.href = '/auth'
        }} icon={<FiLogOut />}>
          Log Out
        </Button>
      </motion.div>
    </motion.div>
  )
}
