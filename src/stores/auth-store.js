import { create } from "zustand";
import { persist } from "zustand/middleware";
export const AUTH_STORAGE_KEY = "mahaseel-auth";
// نوحّد كتابة الدور قبل استخدامه في الواجهة.
export const normalizeUser = (u) => {
  if (!u || !u.role) return u;
  return { ...u, role: String(u.role).toUpperCase() };
};
export const useAuthStore = create()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      hydrated: false,
      setTokens: ({ accessToken, refreshToken }) =>
        set({ accessToken, refreshToken }),
      setUser: (user) => set({ user: user ? normalizeUser(user) : user }),
      clear: () => set({ accessToken: null, refreshToken: null, user: null }),
    }),
    {
      name: AUTH_STORAGE_KEY,
      partialize: ({ accessToken, refreshToken, user }) => ({
        accessToken,
        refreshToken,
        user,
      }),
      // نؤجل العلامة حتى يكتمل إنشاء مخزن الجلسة.
      onRehydrateStorage: () => () => {
        queueMicrotask(() => useAuthStore.setState({ hydrated: true }));
      },
      merge: (persisted, current) => {
        const p = persisted;
        return {
          ...current,
          ...p,
          user: p?.user ? normalizeUser(p.user) : null,
        };
      },
    },
  ),
);
