'use client'

import { useEffect, useRef } from 'react'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import { useWishStore } from '@/store/useWishStore'
import type { Wish } from '@/types/wishes'
import type { FountainSceneHandle } from '@/components/fountain/FountainScene'
import { useCoinThrow } from '@/components/fountain/useCoinThrow'

interface Props {
  fountainId: string
  initialWishes: Wish[]
  fountainHandle: FountainSceneHandle | null
  fountainRef: React.RefObject<HTMLDivElement | null>
}

export function useWishFeed({ fountainId, initialWishes, fountainHandle, fountainRef }: Props) {
  const setWishes = useWishStore((s) => s.setWishes)
  const prependWish = useWishStore((s) => s.prependWish)
  const updateCoinCount = useWishStore((s) => s.updateCoinCount)
  const { throwCoin } = useCoinThrow()
  const initializedRef = useRef(false)

  // Load initial wishes exactly once
  useEffect(() => {
    if (initializedRef.current) return
    initializedRef.current = true
    setWishes(initialWishes)
  }, [initialWishes, setWishes])

  // Subscribe to real-time updates
  useEffect(() => {
    const supabase = getSupabaseBrowserClient()

    const channel = supabase
      .channel(`fountain:${fountainId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'wishes', filter: `fountain_id=eq.${fountainId}` },
        (payload) => {
          const raw = payload.new as Record<string, unknown>
          const wish: Wish = {
            id: raw.id as string,
            fountain_id: raw.fountain_id as string,
            body: raw.body as string,
            coin_count: raw.coin_count as number,
            is_fulfilled: raw.is_fulfilled as boolean,
            created_at: raw.created_at as string,
          }
          prependWish(wish)

          // Ambient animation: a coin drop into the fountain from a random edge position
          if (fountainHandle && fountainRef.current) {
            const rect = fountainRef.current.getBoundingClientRect()
            const fakeEl = document.createElement('div')
            // Position the fake origin at a random spot along the top edge of the fountain
            fakeEl.style.cssText = `
              position: fixed;
              left: ${rect.left + rect.width * (0.25 + Math.random() * 0.5)}px;
              top: ${rect.top + 10}px;
              width: 1px; height: 1px;
              pointer-events: none;
            `
            document.body.appendChild(fakeEl)
            throwCoin({ fromElement: fakeEl, fountainHandle, size: 'ambient' })
              .finally(() => fakeEl.remove())
          }
        },
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'wishes', filter: `fountain_id=eq.${fountainId}` },
        (payload) => {
          const raw = payload.new as Record<string, unknown>
          updateCoinCount(raw.id as string, raw.coin_count as number)
        },
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [fountainId, fountainHandle, fountainRef, prependWish, updateCoinCount, throwCoin])
}
