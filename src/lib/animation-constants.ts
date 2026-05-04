export const COIN = {
  arcDuration: 0.72,
  sinkDuration: 0.6,
  splashOffset: '-=0.18',  // overlap with arc end
  sinkOffset: '-=0.12',
  rotations: 2.5,
  size: 28,
  ambientSize: 14,
  ambientArcDuration: 0.45,
  rippleCount: 3,
  rippleMaxRadius: 55,
  rippleStagger: 0.1,
  rippleDuration: 0.85,
} as const

// Water surface position as fraction of the fountain SVG bounding box
// (used to compute landing coordinates from the SVG's DOMRect)
export const WATER_SURFACE = {
  xFraction: 0.5,   // horizontal center
  yFraction: 0.63,  // 63% down the SVG height
} as const

// How far above the fountain the coin arc peaks (in px from landing y)
export const ARC_PEAK_OFFSET = 160
