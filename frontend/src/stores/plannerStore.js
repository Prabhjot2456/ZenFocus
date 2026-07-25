import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const usePlannerStore = create(
  persist(
    (set, get) => ({
      subjects: [],
      tasks: [],
      weeklyGoalHours: 20,

      // ── Subjects ────────────────────────────────────────────────────

      addSubject: ({ name, color = '#6366f1' }) =>
        set((state) => ({
          subjects: [
            ...state.subjects,
            { id: crypto.randomUUID(), name, color },
          ],
        })),

      removeSubject: (id) =>
        set((state) => ({
          subjects: state.subjects.filter((s) => s.id !== id),
          tasks: state.tasks.filter((t) => t.subjectId !== id),
        })),

      // ── Tasks ───────────────────────────────────────────────────────

      addTask: ({
        subjectId,
        title,
        description = '',
        priority = 'medium',
        deadline = null,
        estimatedMinutes = 30,
      }) =>
        set((state) => ({
          tasks: [
            ...state.tasks,
            {
              id: crypto.randomUUID(),
              subjectId,
              title,
              description,
              priority,
              deadline,
              estimatedMinutes,
              isCompleted: false,
              createdAt: new Date().toISOString(),
              completedAt: null,
              order: state.tasks.length,
            },
          ],
        })),

      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, ...updates } : t
          ),
        })),

      removeTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== id),
        })),

      toggleTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  isCompleted: !t.isCompleted,
                  completedAt: !t.isCompleted ? new Date().toISOString() : null,
                }
              : t
          ),
        })),

      reorderTasks: (orderedIds) =>
        set((state) => ({
          tasks: state.tasks.map((t) => {
            const newOrder = orderedIds.indexOf(t.id);
            return newOrder !== -1 ? { ...t, order: newOrder } : t;
          }),
        })),
    }),
    {
      name: 'zenfocus-planner',
    }
  )
);
