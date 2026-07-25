import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSettingsStore } from '../../stores/settingsStore'
import { usePomodoroStore } from '../../stores/pomodoroStore'
import { useToastStore } from '../../stores/toastStore'
import { FiMic, FiMicOff } from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'

/**
 * Floating voice control button with Web Speech API
 */
export default function VoiceControl() {
  const { voiceCommands } = useSettingsStore()
  const navigate = useNavigate()
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const recognitionRef = useRef(null)
  const timeoutRef = useRef(null)

  // Check if Speech API is available
  const SpeechRecognition = typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null

  const processCommand = useCallback((text) => {
    const cmd = text.toLowerCase().trim()
    const { addToast } = useToastStore.getState()
    const pomo = usePomodoroStore.getState()

    if (cmd.includes('start pomodoro') || cmd.includes('start focus')) {
      navigate('/app/pomodoro')
      pomo.startFocus()
      addToast('🎯 Starting Pomodoro focus session', 'success')
    } else if (cmd.includes('pause') || cmd.includes('stop')) {
      pomo.pause()
      addToast('⏸️ Timer paused', 'info')
    } else if (cmd.includes('resume') || cmd.includes('continue')) {
      pomo.resume()
      addToast('▶️ Timer resumed', 'success')
    } else if (cmd.includes('reset')) {
      pomo.reset()
      addToast('🔄 Timer reset', 'info')
    } else if (cmd.includes('analytics') || cmd.includes('stats')) {
      navigate('/app/analytics')
      addToast('📊 Opening Analytics', 'info')
    } else if (cmd.includes('planner') || cmd.includes('tasks')) {
      navigate('/app/planner')
      addToast('📋 Opening Planner', 'info')
    } else if (cmd.includes('dashboard') || cmd.includes('home')) {
      navigate('/app')
      addToast('🏠 Going to Dashboard', 'info')
    } else {
      addToast(`🎤 Heard: "${text}"`, 'info')
    }
  }, [navigate])

  const startListening = useCallback(() => {
    if (!SpeechRecognition) {
      useToastStore.getState().addToast('Voice control not supported in this browser', 'error')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onresult = (event) => {
      const result = event.results[event.results.length - 1]
      const text = result[0].transcript
      setTranscript(text)

      if (result.isFinal) {
        processCommand(text)
        setTimeout(() => {
          setTranscript('')
          setIsListening(false)
        }, 1500)
      }
    }

    recognition.onerror = () => {
      setIsListening(false)
      setTranscript('')
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognitionRef.current = recognition
    recognition.start()
    setIsListening(true)

    // Auto-stop after 10 seconds
    timeoutRef.current = setTimeout(() => {
      recognition.stop()
      setIsListening(false)
      setTranscript('')
    }, 10000)
  }, [SpeechRecognition, processCommand])

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    clearTimeout(timeoutRef.current)
    setIsListening(false)
    setTranscript('')
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) recognitionRef.current.stop()
      clearTimeout(timeoutRef.current)
    }
  }, [])

  if (!voiceCommands || !SpeechRecognition) return null

  return (
    <div className="fixed bottom-24 md:bottom-6 right-6 z-40">
      <AnimatePresence>
        {transcript && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            className="absolute bottom-16 right-0 bg-[#0f172a]/80 backdrop-blur-xl rounded-xl shadow-[0_0_15px_rgba(124,58,237,0.15)] border border-white/10 px-4 py-2 mb-2 whitespace-nowrap max-w-xs"
          >
            <p className="text-sm text-white">🎤 {transcript}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={isListening ? stopListening : startListening}
        className={`relative w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-colors ${
          isListening
            ? 'bg-red-500/20 text-red-500 border border-red-500'
            : 'bg-primary/20 border border-primary text-white shadow-[0_0_15px_rgba(124,58,237,0.3)]'
        }`}
      >
        {isListening ? <FiMicOff size={22} /> : <FiMic size={22} />}

        {/* Pulsing rings when listening */}
        {isListening && (
          <>
            <span className="absolute inset-0 rounded-full border-2 border-red-400 animate-ping opacity-30" />
            <span className="absolute -inset-2 rounded-full border border-red-400 animate-ping opacity-20" style={{ animationDelay: '0.2s' }} />
            <span className="absolute -inset-4 rounded-full border border-red-400 animate-ping opacity-10" style={{ animationDelay: '0.4s' }} />
          </>
        )}
      </motion.button>
    </div>
  )
}
