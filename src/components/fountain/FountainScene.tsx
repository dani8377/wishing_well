'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'

// Stable scatter positions for coins already at the bottom of the pool
const BOTTOM_COINS = [
  { x: 355, y: 320, rx: 7, ry: 3, rot: -15 },
  { x: 420, y: 330, rx: 6, ry: 2.5, rot: 30 },
  { x: 385, y: 338, rx: 5, ry: 2, rot: 5 },
  { x: 440, y: 315, rx: 8, ry: 3.5, rot: -40 },
  { x: 370, y: 345, rx: 6, ry: 2.5, rot: 20 },
  { x: 410, y: 348, rx: 5, ry: 2, rot: -10 },
  { x: 345, y: 332, rx: 7, ry: 3, rot: 45 },
  { x: 460, y: 326, rx: 6, ry: 2.5, rot: -25 },
  { x: 395, y: 355, rx: 5, ry: 2, rot: 15 },
  { x: 430, y: 340, rx: 7, ry: 3, rot: -35 },
  { x: 362, y: 358, rx: 6, ry: 2.5, rot: 55 },
  { x: 450, y: 346, rx: 5, ry: 2, rot: -5 },
]

export interface FountainSceneHandle {
  triggerRipple: () => void
  addCoinToPool: () => void
  getSvgElement: () => SVGSVGElement | null
}

interface Props {
  onReady?: (handle: FountainSceneHandle) => void
}

export default function FountainScene({ onReady }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const turbulenceRef = useRef<SVGFETurbulenceElement>(null)
  const ripplesRef = useRef<SVGGElement>(null)
  const coinsLayerRef = useRef<SVGGElement>(null)
  const waterAnimRef = useRef<gsap.core.Tween | null>(null)

  useEffect(() => {
    if (!turbulenceRef.current) return

    // Gentle perpetual water shimmer
    waterAnimRef.current = gsap.to(turbulenceRef.current, {
      attr: { baseFrequency: '0.026 0.048', seed: 5 },
      duration: 5,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    })

    return () => { waterAnimRef.current?.kill() }
  }, [])

  useEffect(() => {
    if (!onReady || !svgRef.current) return

    const handle: FountainSceneHandle = {
      getSvgElement: () => svgRef.current,

      triggerRipple: () => {
        const container = ripplesRef.current
        if (!container || !svgRef.current) return

        const centerX = 400
        const centerY = 296

        for (let i = 0; i < 3; i++) {
          const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
          circle.setAttribute('cx', String(centerX + (Math.random() - 0.5) * 30))
          circle.setAttribute('cy', String(centerY + (Math.random() - 0.5) * 12))
          circle.setAttribute('r', '4')
          circle.setAttribute('fill', 'none')
          circle.setAttribute('stroke', 'rgba(180,220,255,0.7)')
          circle.setAttribute('stroke-width', '1.5')
          container.appendChild(circle)

          gsap.to(circle, {
            attr: { r: 40 + i * 14 },
            opacity: 0,
            duration: 0.75 + i * 0.18,
            delay: i * 0.1,
            ease: 'power2.out',
            onComplete: () => circle.remove(),
          })
        }
      },

      addCoinToPool: () => {
        const layer = coinsLayerRef.current
        if (!layer) return

        // Add a new coin at a random position within the pool ellipse
        const angle = Math.random() * Math.PI * 2
        const r = Math.random() * 0.65
        const cx = 400 + Math.cos(angle) * r * 90
        const cy = 330 + Math.sin(angle) * r * 28
        const rot = (Math.random() - 0.5) * 70

        const coin = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse')
        coin.setAttribute('cx', String(cx))
        coin.setAttribute('cy', String(cy))
        coin.setAttribute('rx', String(5 + Math.random() * 3))
        coin.setAttribute('ry', String(2 + Math.random() * 1.5))
        coin.setAttribute('transform', `rotate(${rot}, ${cx}, ${cy})`)
        coin.setAttribute('fill', 'url(#coinGradient)')
        coin.setAttribute('opacity', '0')
        layer.appendChild(coin)

        gsap.to(coin, { opacity: 0.75, duration: 0.4, ease: 'power2.out' })
      },
    }

    onReady(handle)
  }, [onReady])

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 800 420"
      aria-hidden="true"
      className="w-full max-w-2xl mx-auto select-none"
      style={{ filter: 'drop-shadow(0 8px 32px rgba(0,0,0,0.5))' }}
    >
      <defs>
        {/* Water shimmer displacement */}
        <filter id="waterFilter" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence
            ref={turbulenceRef}
            id="water-turbulence"
            type="fractalNoise"
            baseFrequency="0.022 0.042"
            numOctaves="2"
            seed="1"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="5"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        {/* Pool water depth gradient */}
        <radialGradient id="poolGradient" cx="50%" cy="45%" r="58%">
          <stop offset="0%"   stopColor="#1a5a82" />
          <stop offset="45%"  stopColor="#0e3d5c" />
          <stop offset="100%" stopColor="#061e30" />
        </radialGradient>

        {/* Stone basin gradient */}
        <radialGradient id="basinGradient" cx="50%" cy="35%" r="60%">
          <stop offset="0%"   stopColor="#6b5a4e" />
          <stop offset="60%"  stopColor="#4a3c32" />
          <stop offset="100%" stopColor="#2e261e" />
        </radialGradient>

        {/* Inner stone rim */}
        <radialGradient id="rimGradient" cx="50%" cy="30%" r="55%">
          <stop offset="0%"   stopColor="#7a6858" />
          <stop offset="100%" stopColor="#3c3028" />
        </radialGradient>

        {/* Coin gold gradient */}
        <radialGradient id="coinGradient" cx="35%" cy="35%" r="65%">
          <stop offset="0%"   stopColor="#e8c96a" />
          <stop offset="50%"  stopColor="#c9a84c" />
          <stop offset="100%" stopColor="#8a6820" />
        </radialGradient>

        {/* Water surface shimmer */}
        <linearGradient id="surfaceShimmer" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%"   stopColor="#1a7aaa" stopOpacity="0.0" />
          <stop offset="35%"  stopColor="#4db8d4" stopOpacity="0.18" />
          <stop offset="65%"  stopColor="#4db8d4" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#1a7aaa" stopOpacity="0.0" />
        </linearGradient>

        {/* Ambient glow under water center */}
        <radialGradient id="glowGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor="#2a9fd0" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#2a9fd0" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ── Outer stone basin ── */}
      <ellipse cx="400" cy="365" rx="355" ry="46" fill="#1e1610" />
      <ellipse cx="400" cy="358" rx="350" ry="118" fill="url(#basinGradient)" />
      <ellipse cx="400" cy="352" rx="318" ry="100" fill="url(#rimGradient)" />

      {/* ── Pool water depth ── */}
      <ellipse cx="400" cy="346" rx="298" ry="88" fill="url(#poolGradient)" />

      {/* ── Ambient glow ── */}
      <ellipse cx="400" cy="330" rx="200" ry="65" fill="url(#glowGradient)" />

      {/* ── Coins at bottom ── */}
      <g ref={coinsLayerRef} opacity="0.78">
        {BOTTOM_COINS.map((c, i) => (
          <ellipse
            key={i}
            cx={c.x}
            cy={c.y}
            rx={c.rx}
            ry={c.ry}
            transform={`rotate(${c.rot}, ${c.x}, ${c.y})`}
            fill="url(#coinGradient)"
          />
        ))}
      </g>

      {/* ── Water surface with shimmer ── */}
      <ellipse
        cx="400"
        cy="296"
        rx="290"
        ry="82"
        fill="url(#poolGradient)"
        opacity="0.55"
        filter="url(#waterFilter)"
      />
      <ellipse
        cx="400"
        cy="294"
        rx="286"
        ry="80"
        fill="url(#surfaceShimmer)"
      />

      {/* ── Ripple container — GSAP inserts circles here ── */}
      <g ref={ripplesRef} />

      {/* ── Stone basin top rim highlight ── */}
      <ellipse cx="400" cy="230" rx="294" ry="68" fill="none" stroke="#8a7060" strokeWidth="1.5" opacity="0.4" />
      <ellipse cx="400" cy="232" rx="288" ry="65" fill="none" stroke="#9a8070" strokeWidth="0.5" opacity="0.25" />
    </svg>
  )
}
