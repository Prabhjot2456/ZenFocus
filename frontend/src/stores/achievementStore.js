import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const DEFAULT_ACHIEVEMENTS = [
  {
    id: 'first_session',
    name: 'First Step',
    description: 'Complete your first focus session',
    icon: '🚀',
    requirement: 1,
    progress: 0,
    isUnlocked: false,
    unlockedAt: null,
  },
  {
    id: 'ten_sessions',
    name: 'Getting Started',
    description: 'Complete 10 focus sessions',
    icon: '🔥',
    requirement: 10,
    progress: 0,
    isUnlocked: false,
    unlockedAt: null,
  },
  {
    id: 'fifty_sessions',
    name: 'Focused Mind',
    description: 'Complete 50 focus sessions',
    icon: '🧠',
    requirement: 50,
    progress: 0,
    isUnlocked: false,
    unlockedAt: null,
  },
  {
    id: 'hundred_sessions',
    name: 'Centurion',
    description: 'Complete 100 focus sessions',
    icon: '💯',
    requirement: 100,
    progress: 0,
    isUnlocked: false,
    unlockedAt: null,
  },
  {
    id: 'week_streak',
    name: 'Week Warrior',
    description: 'Maintain a 7-day focus streak',
    icon: '📅',
    requirement: 7,
    progress: 0,
    isUnlocked: false,
    unlockedAt: null,
  },
  {
    id: 'month_streak',
    name: 'Monthly Master',
    description: 'Maintain a 30-day focus streak',
    icon: '🏆',
    requirement: 30,
    progress: 0,
    isUnlocked: false,
    unlockedAt: null,
  },
  {
    id: 'hundred_hours',
    name: 'Time Lord',
    description: 'Accumulate 100 hours of focus time',
    icon: '⏳',
    requirement: 100,
    progress: 0,
    isUnlocked: false,
    unlockedAt: null,
  },
  {
    id: 'productivity_master',
    name: 'Productivity Master',
    description: 'Hit your daily goal 30 times',
    icon: '👑',
    requirement: 30,
    progress: 0,
    isUnlocked: false,
    unlockedAt: null,
  },
];

const POINTS_PER_BADGE = 100;

export const useAchievementStore = create(
  persist(
    (set, get) => ({
      achievements: DEFAULT_ACHIEVEMENTS,
      totalPoints: 0,

      /**
       * Check progress for a specific achievement and unlock it if the
       * requirement is met.
       *
       * @param {string} id          – achievement id
       * @param {number} newProgress – current absolute progress value
       */
      checkAndUnlock: (id, newProgress) =>
        set((state) => {
          let pointsDelta = 0;
          const achievements = state.achievements.map((a) => {
            if (a.id !== id) return a;
            if (a.isUnlocked) return { ...a, progress: Math.max(a.progress, newProgress) };

            const updated = { ...a, progress: newProgress };
            if (newProgress >= a.requirement) {
              updated.isUnlocked = true;
              updated.unlockedAt = new Date().toISOString();
              pointsDelta += POINTS_PER_BADGE;
            }
            return updated;
          });

          return {
            achievements,
            totalPoints: state.totalPoints + pointsDelta,
          };
        }),

      getProgress: (id) => {
        const a = get().achievements.find((a) => a.id === id);
        if (!a) return 0;
        return Math.min((a.progress / a.requirement) * 100, 100);
      },

      resetAchievements: () =>
        set({
          achievements: DEFAULT_ACHIEVEMENTS,
          totalPoints: 0,
        }),
    }),
    {
      name: 'zenfocus-achievements',
    }
  )
);
