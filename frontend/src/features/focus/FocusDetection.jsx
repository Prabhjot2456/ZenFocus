import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSettingsStore } from '../../stores/settingsStore'
import { usePomodoroStore } from '../../stores/pomodoroStore'
import { useToastStore } from '../../stores/toastStore'
import { FiEye, FiEyeOff, FiAlertTriangle } from 'react-icons/fi'

/**
 * Focus detection using webcam motion detection
 * Compares video frames to detect presence/absence
 */
export default function FocusDetection() {
  const { focusDetection } = useSettingsStore()
  const [status, setStatus] = useState('idle') // idle, focused, distracted, away
  const [showPanel, setShowPanel] = useState(false)
  const [showWarning, setShowWarning] = useState(false)
  const [stats, setStats] = useState({ focusPercentage: 100, distractionCount: 0, checks: 0 })
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const prevFrameRef = useRef(null)
  const streamRef = useRef(null)
  const awayCountRef = useRef(0)
  const intervalRef = useRef(null)

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 160, height: 120 } })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.play()
      }
      setStatus('focused')
      useToastStore.getState().addToast('📷 Focus detection active', 'info')
    } catch {
      setStatus('idle')
      useToastStore.getState().addToast('Camera access denied', 'error')
    }
  }, [])

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    setStatus('idle')
    clearInterval(intervalRef.current)
  }, [])

  // Compare frames to detect motion
  const checkFocus = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    canvas.width = 160
    canvas.height = 120
    ctx.drawImage(videoRef.current, 0, 0, 160, 120)
    const currentFrame = ctx.getImageData(0, 0, 160, 120)

    if (prevFrameRef.current) {
      let diff = 0
      const data1 = prevFrameRef.current.data
      const data2 = currentFrame.data
      for (let i = 0; i < data1.length; i += 16) { // Sample every 4th pixel
        diff += Math.abs(data1[i] - data2[i])
      }
      const avgDiff = diff / (data1.length / 16)

      setStats(prev => {
        const newChecks = prev.checks + 1
        if (avgDiff < 2) {
          // Very little movement — may be away
          awayCountRef.current++
          if (awayCountRef.current > 5) { // ~10 seconds
            setStatus('away')
            setShowWarning(true)
            // Auto pause pomodoro after extended absence
            if (awayCountRef.current > 15) {
              const pomo = usePomodoroStore.getState()
              if (pomo.isRunning && !pomo.isPaused) pomo.pause()
            }
            return { ...prev, checks: newChecks, distractionCount: prev.distractionCount + 1, focusPercentage: Math.max(0, Math.round(((newChecks - awayCountRef.current) / newChecks) * 100)) }
          }
          setStatus('distracted')
          return { ...prev, checks: newChecks, focusPercentage: Math.round(((newChecks - awayCountRef.current) / newChecks) * 100) }
        } else {
          // Movement detected — user is present
          if (awayCountRef.current > 5) {
            setShowWarning(false)
          }
          awayCountRef.current = 0
          setStatus('focused')
          return { ...prev, checks: newChecks, focusPercentage: Math.round(((newChecks - awayCountRef.current) / newChecks) * 100) }
        }
      })
    }

    prevFrameRef.current = currentFrame
  }, [])

  // Start/stop based on setting
  useEffect(() => {
    if (focusDetection) {
      startCamera()
      intervalRef.current = setInterval(checkFocus, 2000)
    } else {
      stopCamera()
    }
    return () => {
      stopCamera()
    }
  }, [focusDetection, startCamera, stopCamera, checkFocus])

  if (!focusDetection) return null

  const statusColors = { focused: 'bg-green-500', distracted: 'bg-yellow-500', away: 'bg-red-500', idle: 'bg-gray-400' }
  const statusLabels = { focused: 'Focused', distracted: 'Distracted', away: 'Away', idle: 'Idle' }

  return (
    <>
      {/* Hidden video & canvas */}
      <video ref={videoRef} className="hidden" muted playsInline />
      <canvas ref={canvasRef} className="hidden" />

      {/* Focus Warning Overlay */}
      <AnimatePresence>
        {showWarning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
            onClick={() => setShowWarning(false)}
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="bg-[#0f172a]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-8 text-center shadow-2xl max-w-sm mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <FiAlertTriangle size={48} className="text-warning mx-auto mb-4" />
              <h2 className="text-xl font-bold text-white mb-2">Focus Lost</h2>
              <p className="text-gray-400 mb-4">
                It looks like you&apos;ve stepped away. Click below to resume your session.
              </p>
              <button onClick={() => setShowWarning(false)}
                className="bg-primary/20 border border-primary text-white px-6 py-3 rounded-xl font-medium shadow-[0_0_15px_rgba(124,58,237,0.3)]">
                I&apos;m Back!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Status Indicator */}
      <div className="fixed top-4 right-4 z-30">
        <motion.button
          whileHover={{ scale: 1.05 }}
          onClick={() => setShowPanel(!showPanel)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1e293b] border border-white/10 shadow-sm text-gray-400 hover:text-white hover:border-white/30 transition-all"
        >
          <div className={`w-2.5 h-2.5 rounded-full ${statusColors[status]} ${status === 'focused' ? 'animate-pulse' : ''}`} />
          <span className="text-xs font-medium text-white">{statusLabels[status]}</span>
          {status === 'focused' ? <FiEye size={12} /> : <FiEyeOff size={12} />}
        </motion.button>

        {/* Stats Panel */}
        <AnimatePresence>
          {showPanel && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="absolute top-12 right-0 w-56 bg-[#0f172a]/80 backdrop-blur-xl rounded-xl shadow-xl border border-white/10 p-4"
            >
              <h4 className="font-semibold text-sm text-white mb-3">Focus Stats</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Focus</span>
                  <span className="font-medium text-white">{stats.focusPercentage}%</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                  <div className="h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(124,58,237,0.8)] transition-all" style={{ width: `${stats.focusPercentage}%` }} />
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Distractions</span>
                  <span className="font-medium text-white">{stats.distractionCount}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}
