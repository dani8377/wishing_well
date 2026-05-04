'use client'

import { useState, useCallback } from 'react'
import { useSessionStore } from '@/store/useSessionStore'
import type { FountainSceneHandle } from '@/components/fountain/FountainScene'
import { useCoinThrow } from '@/components/fountain/useCoinThrow'
import type { CreateWishResponse, ApiError } from '@/types/api'

interface SubmitConfig {
  fountainSlug: string
  fountainHandle: FountainSceneHandle | null
  buttonRef: React.RefObject<HTMLButtonElement | null>
}

export function useWishSubmit({ fountainSlug, fountainHandle, buttonRef }: SubmitConfig) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [justSubmitted, setJustSubmitted] = useState(false)
  const sessionToken = useSessionStore((s) => s.sessionToken)
  const addMyWishId = useSessionStore((s) => s.addMyWishId)
  const { throwCoin } = useCoinThrow()

  const submit = useCallback(
    async (body: string, onSuccess?: () => void) => {
      if (isSubmitting || !sessionToken) return
      setIsSubmitting(true)
      setError(null)

      // Fire animation immediately on click (before API responds)
      if (fountainHandle && buttonRef.current) {
        throwCoin({
          fromElement: buttonRef.current,
          fountainHandle,
          size: 'full',
        }).catch(() => {})
      }

      try {
        const res = await fetch('/api/wishes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ body, fountainSlug, sessionToken }),
        })

        const data: CreateWishResponse | ApiError = await res.json()

        if (!res.ok) {
          setError((data as ApiError).error ?? 'Something went wrong.')
          return
        }

        addMyWishId((data as CreateWishResponse).wish.id)
        setJustSubmitted(true)
        onSuccess?.()
        setTimeout(() => setJustSubmitted(false), 3000)
      } catch {
        setError('Could not reach the fountain. Please try again.')
      } finally {
        setIsSubmitting(false)
      }
    },
    [isSubmitting, sessionToken, fountainSlug, fountainHandle, buttonRef, throwCoin, addMyWishId],
  )

  return { submit, isSubmitting, error, justSubmitted }
}
