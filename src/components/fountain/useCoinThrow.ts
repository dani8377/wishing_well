'use client'

import { useCallback, useRef } from 'react'
import gsap from 'gsap'
import { COIN, WATER_SURFACE, ARC_PEAK_OFFSET } from '@/lib/animation-constants'
import { playCoinPlink, playWaterSplash } from '@/lib/sounds'
import type { FountainSceneHandle } from './FountainScene'

interface ThrowConfig {
  fromElement: HTMLElement
  fountainHandle: FountainSceneHandle
  size?: 'full' | 'ambient'
  onLand?: () => void
}

function createCoinEl(size: number): HTMLDivElement {
  const el = document.createElement('div')
  el.style.cssText = `
    position: fixed;
    width: ${size}px;
    height: ${size}px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #e8c96a, #c9a84c 55%, #8a6820);
    box-shadow: inset -2px -2px 4px rgba(0,0,0,0.4), 0 0 6px rgba(200,160,60,0.5);
    pointer-events: none;
    z-index: 9999;
    transform-origin: center center;
  `
  document.body.appendChild(el)
  return el
}

export function useCoinThrow() {
  const throwingRef = useRef(false)

  const throwCoin = useCallback(
    ({ fromElement, fountainHandle, size = 'full', onLand }: ThrowConfig): Promise<void> => {
      return new Promise((resolve) => {
        const svgEl = fountainHandle.getSvgElement()
        if (!svgEl) { resolve(); return }

        const coinSize = size === 'full' ? COIN.size : COIN.ambientSize
        const arcDuration = size === 'full' ? COIN.arcDuration : COIN.ambientArcDuration

        const fromRect = fromElement.getBoundingClientRect()
        const svgRect = svgEl.getBoundingClientRect()

        const fromX = fromRect.left + fromRect.width / 2 - coinSize / 2
        const fromY = fromRect.top + fromRect.height / 2 - coinSize / 2
        const toX = svgRect.left + svgRect.width * WATER_SURFACE.xFraction - coinSize / 2
        const toY = svgRect.top + svgRect.height * WATER_SURFACE.yFraction - coinSize / 2
        const peakY = Math.min(fromY, toY) - (size === 'full' ? ARC_PEAK_OFFSET : ARC_PEAK_OFFSET * 0.5)

        const coinEl = createCoinEl(coinSize)
        gsap.set(coinEl, { left: fromX, top: fromY, opacity: 1, scale: 1 })

        if (size === 'full') playCoinPlink()

        const tl = gsap.timeline({
          onComplete: () => {
            coinEl.remove()
            fountainHandle.addCoinToPool()
            onLand?.()
            resolve()
          },
        })

        // Horizontal: linear travel
        tl.to(coinEl, { left: toX, duration: arcDuration, ease: 'none' }, 0)
        // Vertical: parabolic arc up then down
        tl.to(coinEl, { top: peakY, duration: arcDuration * 0.42, ease: 'power2.out' }, 0)
        tl.to(coinEl, { top: toY, duration: arcDuration * 0.58, ease: 'power2.in' }, arcDuration * 0.42)
        // Coin rotation during flight
        tl.to(coinEl, { rotation: 360 * COIN.rotations, duration: arcDuration, ease: 'none' }, 0)

        // Splash phase (overlaps with arc end)
        tl.add(() => {
          if (size === 'full') playWaterSplash()
          fountainHandle.triggerRipple()
        }, COIN.splashOffset)

        // Sink: coin fades down into pool
        tl.to(
          coinEl,
          { top: `+=${coinSize * 1.8}`, opacity: 0, scale: 0.5, duration: COIN.sinkDuration, ease: 'power2.in' },
          COIN.sinkOffset,
        )
      })
    },
    [],
  )

  return { throwCoin, isThrowing: throwingRef.current }
}
