'use client'

import { useRef, useState } from 'react'
import { getCoinTier } from '@/types/wishes'
import { useCoinThrow } from '@/components/fountain/useCoinThrow'
import type { Wish } from '@/types/wishes'
import type { FountainSceneHandle } from '@/components/fountain/FountainScene'
import { useSessionStore } from '@/store/useSessionStore'
import { useWishStore } from '@/store/useWishStore'
import type { AddCoinResponse, ApiError } from '@/types/api'

interface Props {
  wish: Wish
  fountainHandle: FountainSceneHandle | null
}

const tierStyles: Record<number, string> = {
  1: 'text-stone-400/70 text-sm',
  2: 'text-stone-300/80 text-sm',
  3: 'text-stone-200 text-base',
  4: 'text-amber-100 text-base font-medium',
}

const tierCardStyles: Record<number, string> = {
  1: 'border-stone-800/40 bg-stone-900/30',
  2: 'border-stone-700/50 bg-stone-900/40',
  3: 'border-sky-900/50 bg-sky-950/20 shadow-sm shadow-sky-900/20',
  4: 'border-amber-800/50 bg-amber-950/20 shadow-md shadow-amber-900/30 wish-card-shimmer',
}

export default function WishCard({ wish, fountainHandle }: Props) {
  const tier = getCoinTier(wish.coin_count)
  const coinButtonRef = useRef<HTMLButtonElement>(null)
  const [isAdding, setIsAdding] = useState(false)
  const sessionToken = useSessionStore((s) => s.sessionToken)
  const updateCoinCount = useWishStore((s) => s.updateCoinCount)
  const { throwCoin } = useCoinThrow()

  async function handleSupport() {
    if (isAdding || !sessionToken) return
    setIsAdding(true)

    // Fire animation immediately
    if (fountainHandle && coinButtonRef.current) {
      throwCoin({ fromElement: coinButtonRef.current, fountainHandle, size: 'full' }).catch(() => {})
    }

    try {
      const res = await fetch('/api/coins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wishId: wish.id, fountainId: wish.fountain_id, sessionToken }),
      })
      const data: AddCoinResponse | ApiError = await res.json()
      if (res.ok) {
        updateCoinCount(wish.id, (data as AddCoinResponse).coinCount)
      }
    } catch {
      // silent — animation already played
    } finally {
      setIsAdding(false)
    }
  }

  const date = new Date(wish.created_at).toLocaleDateString(undefined, {
    month: 'short', day: 'numeric',
  })

  return (
    <article
      className={`
        rounded-xl border px-4 py-3 flex flex-col gap-2
        transition-all duration-300
        ${tierCardStyles[tier]}
      `}
    >
      <p className={`leading-relaxed font-serif break-words ${tierStyles[tier]}`}>
        {wish.body}
      </p>

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="text-amber-500/70 text-xs" aria-hidden>
            {'◈'.repeat(Math.min(wish.coin_count, 5))}
            {wish.coin_count > 5 && <span className="ml-0.5 text-amber-400/60">+{wish.coin_count - 5}</span>}
          </span>
          <span className="text-stone-600 text-xs">{date}</span>
        </div>

        <button
          ref={coinButtonRef}
          onClick={handleSupport}
          disabled={isAdding}
          title="Throw a coin"
          className="
            text-xs text-stone-500 hover:text-amber-400/80
            transition-colors duration-150
            disabled:opacity-40 disabled:cursor-not-allowed
            focus:outline-none focus:text-amber-400/80
          "
        >
          + coin
        </button>
      </div>
    </article>
  )
}
