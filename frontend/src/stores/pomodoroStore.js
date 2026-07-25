import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const MODE_CONFIGS = {
  '25/5':  { work: 25, break: 5 },
  '50/10': { work: 50, break: 10 },
  '90/20': { work: 90, break: 20 },
};

function getWorkSeconds(state) {
  if (state.mode === 'custom') return state.customWork * 60;
  return MODE_CONFIGS[state.mode].work * 60;
}

function getBreakSeconds(state) {
  if (state.mode === 'custom') return state.customBreak * 60;
  return MODE_CONFIGS[state.mode].break * 60;
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export const usePomodoroStore = create(
  persist(
    (set, get) => ({
      // ── State ───────────────────────────────────────────────────────
      mode: '25/5',
      customWork: 25,
      customBreak: 5,

      isRunning: false,
      isPaused: false,
      isBreak: false,

      remainingSeconds: 25 * 60,
      totalSeconds: 25 * 60,

      // Timestamp tracking for background accuracy
      startedAt: null,        // Date.now() when timer was started/resumed
      remainingAtStart: null,  // remainingSeconds snapshot at startedAt

      sessionsCompleted: 0,
      lastSessionDate: null,    // tracks which day sessionsCompleted belongs to
      totalSessions: 0,
      dailyGoal: 8,
      streak: 0,
      longestStreak: 0,         // all-time best streak
      streakDates: [],

      autoStartBreak: false,
      autoStartFocus: false,

      // ── Actions ─────────────────────────────────────────────────────

      startFocus: () => {
        const state = get();
        const workSecs = getWorkSeconds(state);
        set({
          isRunning: true,
          isPaused: false,
          isBreak: false,
          remainingSeconds: workSecs,
          totalSeconds: workSecs,
          startedAt: Date.now(),
          remainingAtStart: workSecs,
        });
      },

      startBreak: () => {
        const state = get();
        const breakSecs = getBreakSeconds(state);
        set({
          isRunning: true,
          isPaused: false,
          isBreak: true,
          remainingSeconds: breakSecs,
          totalSeconds: breakSecs,
          startedAt: Date.now(),
          remainingAtStart: breakSecs,
        });
      },

      pause: () => {
        const state = get();
        // Snapshot the real remaining time before pausing
        if (state.startedAt) {
          const elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
          const remaining = Math.max(0, state.remainingAtStart - elapsed);
          set({
            isRunning: false,
            isPaused: true,
            remainingSeconds: remaining,
            startedAt: null,
          });
        } else {
          set({ isRunning: false, isPaused: true });
        }
      },

      resume: () => {
        const state = get();
        set({
          isRunning: true,
          isPaused: false,
          startedAt: Date.now(),
          remainingAtStart: state.remainingSeconds,
        });
      },

      reset: () => {
        const state = get();
        const secs = state.isBreak
          ? getBreakSeconds(state)
          : getWorkSeconds(state);
        set({
          isRunning: false,
          isPaused: false,
          remainingSeconds: secs,
          totalSeconds: secs,
          startedAt: null,
          remainingAtStart: null,
        });
      },

      tick: () =>
        set((state) => {
          if (!state.isRunning || state.isPaused || !state.startedAt) return state;
          const elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
          const next = Math.max(0, state.remainingAtStart - elapsed);
          if (next <= 0) {
            // Keep isRunning true momentarily so the component's
            // completion effect can detect the 0-transition and handle it.
            return {
              remainingSeconds: 0,
              startedAt: null,
            };
          }
          return { remainingSeconds: next };
        }),

      setMode: (mode) => {
        const config = MODE_CONFIGS[mode];
        if (mode === 'custom') {
          const state = get();
          set({
            mode: 'custom',
            remainingSeconds: state.customWork * 60,
            totalSeconds: state.customWork * 60,
            isRunning: false,
            isPaused: false,
            isBreak: false,
          });
        } else if (config) {
          set({
            mode,
            remainingSeconds: config.work * 60,
            totalSeconds: config.work * 60,
            isRunning: false,
            isPaused: false,
            isBreak: false,
          });
        }
      },

      setCustomTimes: (workMinutes, breakMinutes) =>
        set((state) => {
          const updates = {
            customWork: workMinutes,
            customBreak: breakMinutes,
          };
          if (state.mode === 'custom' && !state.isRunning) {
            updates.remainingSeconds = workMinutes * 60;
            updates.totalSeconds = workMinutes * 60;
          }
          return updates;
        }),

      completeSession: () =>
        set((state) => {
          const today = todayKey();

          // Reset daily counter if the date has changed
          const baseDaily = state.lastSessionDate === today
            ? state.sessionsCompleted
            : 0;

          const newSessionsCompleted = baseDaily + 1;
          const newTotalSessions = state.totalSessions + 1;

          // Update streak
          let newStreak = state.streak;
          let newStreakDates = [...state.streakDates];

          if (!newStreakDates.includes(today)) {
            newStreakDates.push(today);

            // Check if yesterday is in streak dates to continue streak
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayKey = yesterday.toISOString().slice(0, 10);

            if (newStreakDates.includes(yesterdayKey) || newStreak === 0) {
              newStreak += 1;
            } else {
              newStreak = 1; // streak broken, restart
            }
          }

          const newLongestStreak = Math.max(state.longestStreak, newStreak);

          return {
            sessionsCompleted: newSessionsCompleted,
            lastSessionDate: today,
            totalSessions: newTotalSessions,
            streak: newStreak,
            longestStreak: newLongestStreak,
            streakDates: newStreakDates,
          };
        }),

      setDailyGoal: (goal) => set({ dailyGoal: goal }),
    }),
    {
      name: 'zenfocus-pomodoro',
      partialize: (state) => {
        // Don't persist ephemeral timer state — timestamps go stale on reload
        const { startedAt, remainingAtStart, isRunning, isPaused, ...rest } = state;
        return rest;
      },
    }
  )
);
