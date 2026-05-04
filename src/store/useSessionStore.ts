import { create } from 'zustand'

interface SessionStore {
  sessionToken: string
  myWishIds: Set<string>
  setSessionToken: (token: string) => void
  addMyWishId: (id: string) => void
}

export const useSessionStore = create<SessionStore>((set) => ({
  sessionToken: '',
  myWishIds: new Set(),

  setSessionToken: (token) => set({ sessionToken: token }),

  addMyWishId: (id) =>
    set((state) => ({ myWishIds: new Set([...state.myWishIds, id]) })),
}))
