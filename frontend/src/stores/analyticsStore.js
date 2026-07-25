import { create } from 'zustand';
import { persist } from 'zustand/middleware';

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export const useAnalyticsStore = create(
  persist(
    (set, get) => ({
      focusSessions: [],
      dailyFocusMinutes: {},

      // ── Actions ─────────────────────────────────────────────────────

      logSession: ({ duration, type = 'pomodoro' }) => {
        const date = todayKey();
        set((state) => {
          const prevMinutes = state.dailyFocusMinutes[date] || 0;
          return {
            focusSessions: [
              ...state.focusSessions,
              {
                id: crypto.randomUUID(),
                date,
                duration,
                type,
                completedAt: new Date().toISOString(),
              },
            ],
            dailyFocusMinutes: {
              ...state.dailyFocusMinutes,
              [date]: prevMinutes + duration,
            },
          };
        });
      },

      // ── Selectors / Getters ─────────────────────────────────────────

      getDailyTotal: (dateStr) => {
        const key = dateStr || todayKey();
        return get().dailyFocusMinutes[key] || 0;
      },

      getWeeklyTotal: () => {
        const { dailyFocusMinutes } = get();
        const now = new Date();
        let total = 0;
        for (let i = 0; i < 7; i++) {
          const d = new Date(now);
          d.setDate(d.getDate() - i);
          const key = d.toISOString().slice(0, 10);
          total += dailyFocusMinutes[key] || 0;
        }
        return total;
      },

      getMonthlyTotal: () => {
        const { dailyFocusMinutes } = get();
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const prefix = `${year}-${month}`;
        let total = 0;
        for (const [key, mins] of Object.entries(dailyFocusMinutes)) {
          if (key.startsWith(prefix)) total += mins;
        }
        return total;
      },

      getBestDay: () => {
        const { dailyFocusMinutes } = get();
        let bestDate = null;
        let bestMinutes = 0;
        for (const [date, mins] of Object.entries(dailyFocusMinutes)) {
          if (mins > bestMinutes) {
            bestDate = date;
            bestMinutes = mins;
          }
        }
        if (!bestDate) return null;
        return new Date(bestDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      },

      getTotalHours: () => {
        const { dailyFocusMinutes } = get();
        const totalMinutes = Object.values(dailyFocusMinutes).reduce(
          (sum, m) => sum + m,
          0
        );
        return Math.round((totalMinutes / 60) * 100) / 100;
      },
    }),
    {
      name: 'zenfocus-analytics',
    }
  )
);
