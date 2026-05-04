'use client'

import { useRef, useState } from 'react'
import { useWishSubmit } from './useWishSubmit'
import type { FountainSceneHandle } from '@/components/fountain/FountainScene'

const MAX_CHARS = 280

interface Props {
  fountainSlug: string
  fountainHandle: FountainSceneHandle | null
}

export default function WishForm({ fountainSlug, fountainHandle }: Props) {
  const [text, setText] = useState('')
  const buttonRef = useRef<HTMLButtonElement>(null)

  const { submit, isSubmitting, error, justSubmitted } = useWishSubmit({
    fountainSlug,
    fountainHandle,
    buttonRef,
  })

  const remaining = MAX_CHARS - text.length
  const canSubmit = text.trim().length > 0 && !isSubmitting

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    const wish = text.trim()
    submit(wish, () => setText(''))
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-lg mx-auto flex flex-col gap-3">
      <div className="relative">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={MAX_CHARS}
          placeholder="Make a wish…"
          rows={3}
          disabled={isSubmitting}
          className="
            w-full resize-none rounded-xl px-4 py-3
            bg-stone-900/70 border border-stone-700/50
            text-stone-200 placeholder-stone-500
            focus:outline-none focus:border-sky-700/60 focus:ring-1 focus:ring-sky-700/40
            transition-colors duration-200
            font-serif text-base leading-relaxed
            disabled:opacity-50
          "
        />
        <span
          className={`
            absolute bottom-2.5 right-3 text-xs tabular-nums
            ${remaining < 30 ? 'text-amber-400' : 'text-stone-600'}
          `}
        >
          {remaining}
        </span>
      </div>

      {error && (
        <p className="text-rose-400/80 text-sm text-center">{error}</p>
      )}

      {justSubmitted && (
        <p className="text-sky-400/70 text-sm text-center italic">
          Your wish has been cast.
        </p>
      )}

      <button
        ref={buttonRef}
        type="submit"
        disabled={!canSubmit}
        className="
          self-center px-8 py-2.5 rounded-full
          bg-gradient-to-b from-amber-600/80 to-amber-800/80
          border border-amber-500/40
          text-amber-100 text-sm tracking-widest uppercase font-medium
          shadow-md shadow-amber-900/40
          hover:from-amber-500/90 hover:to-amber-700/90
          active:scale-95
          disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100
          transition-all duration-150
          focus:outline-none focus:ring-2 focus:ring-amber-500/50
        "
      >
        {isSubmitting ? 'Casting…' : 'Throw coin'}
      </button>
    </form>
  )
}
