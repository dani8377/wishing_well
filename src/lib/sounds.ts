'use client'

import { Howl } from 'howler'

let plink: Howl | null = null
let splash: Howl | null = null
let initialized = false

export function initSounds() {
  if (initialized) return
  initialized = true

  plink = new Howl({
    src: ['/sounds/coin-plink.mp3'],
    volume: 0.6,
    onloaderror: () => { plink = null },
  })

  splash = new Howl({
    src: ['/sounds/water-splash.mp3'],
    volume: 0.4,
    onloaderror: () => { splash = null },
  })
}

export function playCoinPlink() {
  plink?.play()
}

export function playWaterSplash() {
  splash?.play()
}
