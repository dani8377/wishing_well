import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Silence the GSAP server-side import warning — GSAP detects the DOM on load
  serverExternalPackages: ['gsap'],
}

export default nextConfig
