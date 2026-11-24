import { create } from "zustand";

export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isInitializing: true,
  setAuth: (user, token) => set({ user, token }),
  clearAuth: () => set({ user: null, token: null }),
  finishInit: () => set({ isInitializing: false }),
}));
