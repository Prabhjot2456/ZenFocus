import { motion } from 'framer-motion';
import { useThemeStore } from '../../stores/themeStore';

export default function MeshGradient() {
  const { isDark, vibe } = useThemeStore();

  // Define colors based on vibe
  const colors = {
    cyberpunk: {
      light: ['rgba(124, 58, 237, 0.2)', 'rgba(6, 182, 212, 0.2)', 'rgba(236, 72, 153, 0.15)'],
      dark: ['rgba(124, 58, 237, 0.15)', 'rgba(6, 182, 212, 0.15)', 'rgba(139, 92, 246, 0.1)'],
      bg: isDark ? '#09090b' : '#F8FAFC'
    },
    ocean: {
      light: ['rgba(2, 132, 199, 0.2)', 'rgba(13, 148, 136, 0.2)', 'rgba(56, 189, 248, 0.15)'],
      dark: ['rgba(2, 132, 199, 0.15)', 'rgba(13, 148, 136, 0.15)', 'rgba(14, 165, 233, 0.1)'],
      bg: isDark ? '#081426' : '#f0f9ff'
    },
    forest: {
      light: ['rgba(5, 150, 105, 0.2)', 'rgba(217, 119, 6, 0.15)', 'rgba(52, 211, 153, 0.15)'],
      dark: ['rgba(5, 150, 105, 0.15)', 'rgba(217, 119, 6, 0.1)', 'rgba(16, 185, 129, 0.1)'],
      bg: isDark ? '#021812' : '#f0fdf4'
    },
    sunset: {
      light: ['rgba(225, 29, 72, 0.15)', 'rgba(234, 88, 12, 0.2)', 'rgba(251, 113, 133, 0.15)'],
      dark: ['rgba(225, 29, 72, 0.12)', 'rgba(234, 88, 12, 0.15)', 'rgba(244, 63, 94, 0.1)'],
      bg: isDark ? '#1a0b12' : '#fff1f2'
    },
    cryptox: {
      light: ['rgba(255, 77, 0, 0.2)', 'rgba(255, 107, 43, 0.2)', 'rgba(255, 140, 0, 0.15)'],
      dark: ['rgba(255, 77, 0, 0.3)', 'rgba(255, 107, 43, 0.15)', 'rgba(255, 140, 0, 0.2)'],
      bg: isDark ? '#020617' : '#fff5f0'
    }
  };

  const currentVibe = colors[vibe] || colors.cyberpunk;
  const gradientColors = isDark ? currentVibe.dark : currentVibe.light;

  return (
    <div 
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none transition-colors duration-700"
      style={{ backgroundColor: currentVibe.bg }}
    >
      <motion.div
        animate={{
          x: [0, 100, -50, 0],
          y: [0, -100, 50, 0],
          scale: [1, 1.1, 0.9, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          repeatType: 'reverse',
          ease: 'easeInOut',
        }}
        className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-[100px] opacity-70"
        style={{ backgroundColor: gradientColors[0] }}
      />
      <motion.div
        animate={{
          x: [0, -150, 50, 0],
          y: [0, 100, -100, 0],
          scale: [1, 1.2, 0.8, 1],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          repeatType: 'reverse',
          ease: 'easeInOut',
        }}
        className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-[120px] opacity-60"
        style={{ backgroundColor: gradientColors[1] }}
      />
      <motion.div
        animate={{
          x: [0, 50, -100, 0],
          y: [0, 50, 100, 0],
          scale: [1, 0.9, 1.1, 1],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          repeatType: 'reverse',
          ease: 'easeInOut',
        }}
        className="absolute top-[30%] left-[40%] w-[40%] h-[40%] rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-[90px] opacity-50"
        style={{ backgroundColor: gradientColors[2] }}
      />
      <div className="absolute inset-0 bg-noise opacity-[0.03]"></div>
    </div>
  );
}
