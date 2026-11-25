import { create } from "zustand";

export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isInitializing: true,
  setAuth: (user, token) => set({ user, token, isInitializing: false }),
  clearAuth: () => set({ user: null, token: null, isInitializing: false }),
  finishInit: () => set({ isInitializing: false }),
}));
