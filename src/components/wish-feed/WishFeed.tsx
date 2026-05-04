'use client'

import { useWishStore } from '@/store/useWishStore'
import { useWishFeed } from './useWishFeed'
import WishCard from './WishCard'
import type { Wish } from '@/types/wishes'
import type { FountainSceneHandle } from '@/components/fountain/FountainScene'

interface Props {
  fountainId: string
  initialWishes: Wish[]
  fountainHandle: FountainSceneHandle | null
  fountainRef: React.RefObject<HTMLDivElement | null>
}

export default function WishFeed({ fountainId, initialWishes, fountainHandle, fountainRef }: Props) {
  useWishFeed({ fountainId, initialWishes, fountainHandle, fountainRef })
  const wishes = useWishStore((s) => s.wishes)

  if (wishes.length === 0) {
    return (
      <p className="text-stone-600 text-sm text-center italic py-8">
        The waters are still. Be the first to cast a wish.
      </p>
    )
  }

  return (
    <section aria-label="Wishes" className="flex flex-col gap-3">
      {wishes.map((wish) => (
        <WishCard key={wish.id} wish={wish} fountainHandle={fountainHandle} />
      ))}
    </section>
  )
}
