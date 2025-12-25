import { create } from 'zustand';
import type { User } from '../types/index.ts';

interface AuthStore {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  login: (userData: { user: User; token: string }) => void;
  logout: () => void;
  initializeAuth: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: null,
  isLoading: true,
  error: null,

  setUser: (user) => set({ user }),
  setToken: (token) => set({ token }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),

  login: (userData) => {
    set({ user: userData.user, token: userData.token });
    localStorage.setItem('authToken', userData.token);
  },

  logout: () => {
    set({ user: null, token: null });
    localStorage.removeItem('authToken');
  },

  initializeAuth: () => {
    try {
      const token = localStorage.getItem('authToken');
      if (token) {
        set({ token, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      set({ isLoading: false });
    }
  }
}));
