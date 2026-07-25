import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiLogin, apiRegister, apiGetMe, apiSyncPush, apiSyncPull } from '../utils/api';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,
      error: null,
      lastSynced: null,

      register: async (username, email, password) => {
        set({ loading: true, error: null });
        try {
          const data = await apiRegister(username, email, password);
          set({
            user: data.user,
            token: data.token,
            isAuthenticated: true,
            loading: false,
            error: null,
          });
          return { success: true };
        } catch (err) {
          set({ loading: false, error: err.message });
          return { success: false, error: err.message };
        }
      },

      login: async (email, password) => {
        set({ loading: true, error: null });
        try {
          const data = await apiLogin(email, password);
          set({
            user: data.user,
            token: data.token,
            isAuthenticated: true,
            loading: false,
            error: null,
          });
          return { success: true };
        } catch (err) {
          set({ loading: false, error: err.message });
          return { success: false, error: err.message };
        }
      },

      loginWithGoogle: async () => {
        set({ loading: true, error: null });
        try {
          const { signInWithPopup } = await import('firebase/auth');
          const { auth, googleProvider } = await import('../config/firebase');
          const { apiLoginWithGoogle } = await import('../utils/api');

          const result = await signInWithPopup(auth, googleProvider);
          const firebaseUser = result.user;

          // Now authenticate with our custom Express backend
          const data = await apiLoginWithGoogle({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL,
          });

          set({
            user: data.user,
            token: data.token,
            isAuthenticated: true,
            loading: false,
            error: null,
          });
          return { success: true };
        } catch (err) {
          console.error('Google Sign-In Error:', err);
          let errorMessage = err.message;
          if (err.code === 'auth/popup-closed-by-user') {
            errorMessage = 'Sign-in cancelled';
          }
          set({ loading: false, error: errorMessage });
          return { success: false, error: errorMessage };
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
          lastSynced: null,
        });
      },

      checkAuth: async () => {
        // Force reset loading state on mount in case it was stuck in localStorage
        set({ loading: false, error: null });
        
        const { token } = get();
        if (!token) return;
        try {
          const data = await apiGetMe();
          set({ user: data.user, isAuthenticated: true });
        } catch {
          // Token expired or invalid
          set({ user: null, token: null, isAuthenticated: false });
        }
      },

      syncToServer: async () => {
        const { token, isAuthenticated } = get();
        if (!token || !isAuthenticated) return;

        try {
          // Gather all store data from localStorage
          const storeKeys = ['zenfocus-pomodoro', 'zenfocus-analytics', 'zenfocus-planner',
            'zenfocus-countdowns', 'zenfocus-achievements', 'zenfocus-settings'];
          const payload = {};
          const nameMap = { 'zenfocus-pomodoro': 'pomodoro', 'zenfocus-analytics': 'analytics',
            'zenfocus-planner': 'planner', 'zenfocus-countdowns': 'countdown',
            'zenfocus-achievements': 'achievements', 'zenfocus-settings': 'settings' };

          storeKeys.forEach(key => {
            const raw = localStorage.getItem(key);
            if (raw) {
              try { payload[nameMap[key]] = JSON.parse(raw); } catch { /* skip */ }
            }
          });

          await apiSyncPush(payload);
          set({ lastSynced: new Date().toISOString() });
        } catch (err) {
          console.error('Sync push failed:', err);
        }
      },

      pullFromServer: async () => {
        const { token, isAuthenticated } = get();
        if (!token || !isAuthenticated) return;

        try {
          const result = await apiSyncPull();
          if (result.data) {
            const nameMap = {
              pomodoro: 'zenfocus-pomodoro', analytics: 'zenfocus-analytics',
              planner: 'zenfocus-planner', countdown: 'zenfocus-countdowns',
              achievements: 'zenfocus-achievements', settings: 'zenfocus-settings'
            };

            Object.entries(result.data).forEach(([key, value]) => {
              if (value && Object.keys(value).length > 0 && nameMap[key]) {
                localStorage.setItem(nameMap[key], JSON.stringify(value));
              }
            });

            set({ lastSynced: result.synced_at });
            return true;
          }
          return false;
        } catch (err) {
          console.error('Sync pull failed:', err);
          return false;
        }
      },

      updateProfile: async (updates) => {
        const { token, user } = get();
        if (!token || !user) return { success: false };
        try {
          const { apiUpdateProfile } = await import('../utils/api');
          await apiUpdateProfile(updates);
          
          set({
            user: { ...user, ...updates }
          });
          return { success: true };
        } catch (err) {
          console.error('Update profile error:', err);
          return { success: false, error: err.message };
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'zenfocus-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        lastSynced: state.lastSynced,
        // specifically exclude 'loading' and 'error' so they don't get stuck on reload
      }),
    }
  )
);
