import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useSettingsStore = create(
  persist(
    (set) => ({
      notifications: true,
      sound: 'default',
      volume: 70,
      language: 'en',

      /**
       * Update one or more settings at once.
       * @param {string|object} keyOrObj – setting key, or an object of updates
       * @param {*}             [value]  – value when keyOrObj is a string
       */
      updateSetting: (keyOrObj, value) =>
        set((state) => {
          if (typeof keyOrObj === 'object') {
            return { ...keyOrObj };
          }
          return { [keyOrObj]: value };
        }),
    }),
    {
      name: 'zenfocus-settings',
    }
  )
);
