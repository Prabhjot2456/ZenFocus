import { create } from 'zustand';

export const useToastStore = create(
  (set) => ({
    toasts: [],

    addToast: ({ message, type = 'info', duration = 3000 }) =>
      set((state) => ({
        toasts: [
          ...state.toasts,
          {
            id: crypto.randomUUID(),
            message,
            type,
            duration,
          },
        ],
      })),

    removeToast: (id) =>
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      })),
  })
);

/**
 * Convenience helper – can be called from anywhere without hooks.
 *
 * @param {string} message
 * @param {'success'|'error'|'info'|'warning'} [type='info']
 * @param {number} [duration=3000]
 */
export const toast = (message, type = 'info', duration = 3000) => {
  useToastStore.getState().addToast({ message, type, duration });
};
