'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import FountainScene, { type FountainSceneHandle } from '@/components/fountain/FountainScene'
import WishForm from '@/components/wish-form/WishForm'
import WishFeed from '@/components/wish-feed/WishFeed'
import { useSessionStore } from '@/store/useSessionStore'
import { getOrCreateSessionToken } from '@/lib/session'
import { initSounds } from '@/lib/sounds'
import type { Wish, Fountain } from '@/types/wishes'

interface Props {
  fountain: Fountain
  initialWishes: Wish[]
}

export default function FountainPage({ fountain, initialWishes }: Props) {
  const [fountainHandle, setFountainHandle] = useState<FountainSceneHandle | null>(null)
  const fountainRef = useRef<HTMLDivElement>(null)
  const setSessionToken = useSessionStore((s) => s.setSessionToken)

  // Initialize session token client-side only
  useEffect(() => {
    const token = getOrCreateSessionToken()
    setSessionToken(token)
  }, [setSessionToken])

  // Init sounds on first user interaction (respects autoplay policy)
  useEffect(() => {
    const handler = () => { initSounds(); window.removeEventListener('pointerdown', handler) }
    window.addEventListener('pointerdown', handler, { once: true })
    return () => window.removeEventListener('pointerdown', handler)
  }, [])

  const handleFountainReady = useCallback((handle: FountainSceneHandle) => {
    setFountainHandle(handle)
  }, [])

  return (
    <main className="min-h-screen flex flex-col items-center px-4 pb-16 pt-10 gap-10">
      {/* Title */}
      <header className="text-center space-y-1">
        <h1 className="text-2xl font-serif tracking-wide text-stone-300">
          {fountain.name}
        </h1>
        {fountain.description && (
          <p className="text-stone-500 text-sm italic">{fountain.description}</p>
        )}
      </header>

      {/* Fountain visualization */}
      <div ref={fountainRef} className="w-full max-w-2xl">
        <FountainScene onReady={handleFountainReady} />
      </div>

      {/* Wish input */}
      <WishForm fountainSlug={fountain.slug} fountainHandle={fountainHandle} />

      {/* Divider */}
      <div className="w-full max-w-lg flex items-center gap-3">
        <div className="flex-1 h-px bg-stone-800" />
        <span className="text-stone-700 text-xs tracking-widest uppercase">Wishes</span>
        <div className="flex-1 h-px bg-stone-800" />
      </div>

      {/* Wish feed */}
      <div className="w-full max-w-lg">
        <WishFeed
          fountainId={fountain.id}
          initialWishes={initialWishes}
          fountainHandle={fountainHandle}
          fountainRef={fountainRef}
        />
      </div>
    </main>
  )
}
