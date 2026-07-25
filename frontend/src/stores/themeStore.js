import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useThemeStore = create(
  persist(
    (set) => ({
      isDark: true,
      vibe: 'cyberpunk', // 'cyberpunk' | 'ocean' | 'forest' | 'sunset'

      toggleTheme: () =>
        set((state) => ({ isDark: !state.isDark })),
      
      setVibe: (vibe) => set({ vibe }),
    }),
    {
      name: 'zenfocus-theme',
    }
  )
);
