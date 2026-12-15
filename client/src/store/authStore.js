import { create } from "zustand";

// Zustand is the app-wide source of truth for the access token and user.
export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isInitializing: true,
  setAuth: (user, token) => set({ user, token, isInitializing: false }),
  clearAuth: () => set({ user: null, token: null, isInitializing: false }),
  finishInit: () => set({ isInitializing: false }),
}));
