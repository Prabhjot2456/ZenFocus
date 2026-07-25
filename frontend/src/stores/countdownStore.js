import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCountdownStore = create(
  persist(
    (set, get) => ({
      countdowns: [],
      templates: [],

      // ── Countdown CRUD ──────────────────────────────────────────────

      addCountdown: ({ name, targetDate, totalSeconds, color = '#6366f1', sound = 'default' }) =>
        set((state) => ({
          countdowns: [
            ...state.countdowns,
            {
              id: crypto.randomUUID(),
              name,
              targetDate: targetDate || null,
              totalSeconds,
              remainingSeconds: totalSeconds,
              isPaused: false,
              isRunning: false,
              isCompleted: false,
              createdAt: new Date().toISOString(),
              color,
              sound,
              startedAt: null,
              remainingAtStart: null,
            },
          ],
        })),

      removeCountdown: (id) =>
        set((state) => ({
          countdowns: state.countdowns.filter((c) => c.id !== id),
        })),

      updateCountdown: (id, updates) =>
        set((state) => ({
          countdowns: state.countdowns.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        })),

      duplicateCountdown: (id) => {
        const original = get().countdowns.find((c) => c.id === id);
        if (!original) return;
        set((state) => ({
          countdowns: [
            ...state.countdowns,
            {
              ...original,
              id: crypto.randomUUID(),
              name: `${original.name} (copy)`,
              remainingSeconds: original.totalSeconds,
              isPaused: false,
              isRunning: false,
              isCompleted: false,
              createdAt: new Date().toISOString(),
              startedAt: null,
              remainingAtStart: null,
            },
          ],
        }));
      },

      // ── Timer controls ──────────────────────────────────────────────

      pauseCountdown: (id) =>
        set((state) => ({
          countdowns: state.countdowns.map((c) => {
            if (c.id !== id) return c;
            // Snapshot the real remaining time
            if (c.startedAt) {
              const elapsed = Math.floor((Date.now() - c.startedAt) / 1000);
              const remaining = Math.max(0, c.remainingAtStart - elapsed);
              return { ...c, isPaused: true, isRunning: false, remainingSeconds: remaining, startedAt: null };
            }
            return { ...c, isPaused: true, isRunning: false };
          }),
        })),

      resumeCountdown: (id) =>
        set((state) => ({
          countdowns: state.countdowns.map((c) =>
            c.id === id && !c.isCompleted
              ? { ...c, isPaused: false, isRunning: true, startedAt: Date.now(), remainingAtStart: c.remainingSeconds }
              : c
          ),
        })),

      resetCountdown: (id) =>
        set((state) => ({
          countdowns: state.countdowns.map((c) =>
            c.id === id
              ? {
                  ...c,
                  remainingSeconds: c.totalSeconds,
                  isPaused: false,
                  isRunning: false,
                  isCompleted: false,
                  startedAt: null,
                  remainingAtStart: null,
                }
              : c
          ),
        })),

      tickCountdown: (id) =>
        set((state) => ({
          countdowns: state.countdowns.map((c) => {
            if (c.id !== id || !c.isRunning || c.isPaused || !c.startedAt) return c;
            const elapsed = Math.floor((Date.now() - c.startedAt) / 1000);
            const next = Math.max(0, c.remainingAtStart - elapsed);
            if (next <= 0) {
              return { ...c, remainingSeconds: 0, isRunning: false, isCompleted: true, startedAt: null };
            }
            return { ...c, remainingSeconds: next };
          }),
        })),

      // ── Templates ───────────────────────────────────────────────────

      addTemplate: ({ name, duration, color = '#6366f1' }) =>
        set((state) => ({
          templates: [
            ...state.templates,
            { id: crypto.randomUUID(), name, duration, color },
          ],
        })),

      removeTemplate: (id) =>
        set((state) => ({
          templates: state.templates.filter((t) => t.id !== id),
        })),
    }),
    {
      name: 'zenfocus-countdowns',
    }
  )
);
