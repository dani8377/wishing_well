import { create } from 'zustand'
import type { Wish } from '@/types/wishes'

interface WishStore {
  wishes: Wish[]
  setWishes: (wishes: Wish[]) => void
  prependWish: (wish: Wish) => void
  updateCoinCount: (wishId: string, coinCount: number) => void
}

export const useWishStore = create<WishStore>((set) => ({
  wishes: [],

  setWishes: (wishes) => set({ wishes }),

  prependWish: (wish) =>
    set((state) => ({ wishes: [wish, ...state.wishes] })),

  updateCoinCount: (wishId, coinCount) =>
    set((state) => ({
      wishes: state.wishes
        .map((w) => (w.id === wishId ? { ...w, coin_count: coinCount } : w))
        .sort((a, b) => b.coin_count - a.coin_count || b.created_at.localeCompare(a.created_at)),
    })),
}))
