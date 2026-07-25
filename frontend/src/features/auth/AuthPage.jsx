import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import { useThemeStore } from '../../stores/themeStore'
import { FiMail, FiLock, FiUser, FiArrowRight, FiEye, FiEyeOff, FiMoon, FiSun } from 'react-icons/fi'

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
}

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const { login, register, loading, error, clearError } = useAuthStore()
  const { isDark, toggleTheme } = useThemeStore()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    clearError()
    let result
    if (isLogin) {
      result = await login(form.email, form.password)
    } else {
      result = await register(form.username, form.email, form.password)
    }
    if (result.success) {
      navigate('/app')
    }
  }

  const toggleMode = () => {
    setIsLogin(!isLogin)
    clearError()
    setForm({ username: '', email: '', password: '' })
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#020617] relative overflow-hidden px-4">
      {/* Background orbs */}
      <motion.div animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 18, repeat: Infinity }} className="absolute top-[10%] left-[10%] w-[350px] h-[350px] rounded-full bg-[#7c3aed]/20 blur-[120px]" />
      <motion.div animate={{ x: [0, -50, 0], y: [0, 40, 0] }} transition={{ duration: 22, repeat: Infinity }} className="absolute bottom-[10%] right-[10%] w-[300px] h-[300px] rounded-full bg-[#3b82f6]/15 blur-[120px]" />

      {/* Auth card */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Logo */}
        <motion.div variants={fadeUp} className="text-center mb-8">
          <Link to="/" className="text-4xl font-extrabold text-white">ZenFocus</Link>
          <p className="text-gray-400 mt-2">
            {isLogin ? 'Welcome back! Sign in to your account' : 'Create an account to get started'}
          </p>
        </motion.div>

        {/* Form card */}
        <motion.div variants={fadeUp} className="bg-[#0f172a]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl shadow-black">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username (register only) */}
            {!isLogin && (
              <div className="relative">
                <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Username"
                  value={form.username}
                  onChange={e => setForm({ ...form, username: e.target.value })}
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-[#1e293b] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-white/20 focus:ring-1 focus:ring-primary/50 transition-all text-sm"
                  required
                  minLength={3}
                />
              </div>
            )}

            {/* Email */}
            <div className="relative">
              <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="email"
                placeholder="Email address"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-[#1e293b] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-white/20 focus:ring-1 focus:ring-primary/50 transition-all text-sm"
                required
              />
            </div>

            {/* Password */}
            <div className="relative">
              <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                className="w-full pl-11 pr-12 py-3.5 rounded-xl bg-[#1e293b] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-white/20 focus:ring-1 focus:ring-primary/50 transition-all text-sm"
                required
                minLength={6}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
                {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>

            {/* Error */}
            {error && (
              <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-sm text-danger bg-danger/10 px-4 py-2.5 rounded-xl">
                {error}
              </motion.p>
            )}

            {/* Submit */}
            <motion.button
              type="submit"
              disabled={loading}
              onClick={() => {
                // We don't need a local state, just check if email/password are filled
                // Actually, let's just leave it relying on the global loading state
                // But we'll conditionally show the spinner only if form is filled
              }}
              whileHover={!loading ? { scale: 1.02 } : {}}
              whileTap={!loading ? { scale: 0.98 } : {}}
              className="w-full bg-primary/20 border border-primary text-white py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(124,58,237,0.3)] hover:bg-primary/30 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
            >
              {loading && (form.email !== '' || form.username !== '') ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {isLogin ? 'Sign In' : 'Create Account'}
                  <FiArrowRight size={16} />
                </>
              )}
            </motion.button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-[#0f172a] px-3 text-sm text-gray-500">or</span>
            </div>
          </div>

          {/* Google Sign In */}
          <motion.button
            type="button"
            onClick={async () => {
              clearError();
              const result = await useAuthStore.getState().loginWithGoogle();
              if (result.success) {
                navigate('/app');
              }
            }}
            disabled={loading}
            whileHover={!loading ? { scale: 1.02 } : {}}
            whileTap={!loading ? { scale: 0.98 } : {}}
            className="mb-4 flex items-center justify-center gap-3 w-full py-3 rounded-xl bg-[#1e293b] border border-white/10 text-white hover:bg-white/5 transition-colors text-sm font-medium disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading && form.email === '' && form.username === '' ? (
              <div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
            )}
            {loading && form.email === '' && form.username === '' ? 'Connecting to Google...' : 'Continue with Google'}
          </motion.button>

          {/* Continue without account */}
          <Link to="/app" className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-white/10 text-gray-400 hover:bg-white/5 hover:text-white transition-colors text-sm font-medium">
            Continue without account
          </Link>
        </motion.div>

        {/* Toggle login/register */}
        <motion.p variants={fadeUp} className="text-center mt-6 text-sm text-gray-500">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button onClick={toggleMode} className="text-primary font-semibold hover:underline">
            {isLogin ? 'Sign Up' : 'Sign In'}
          </button>
        </motion.p>
      </motion.div>
    </div>
  )
}
