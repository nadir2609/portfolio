export type Quality = 'off' | 'low' | 'high'

export type QualitySettings = {
  nodesPerCluster: number
  dpr: [number, number]
  bloom: boolean
  grain: boolean
  parallax: boolean
  animateCamera: boolean
  pointerGlow: boolean
}

export const QUALITY: Record<Exclude<Quality, 'off'>, QualitySettings> = {
  low: { nodesPerCluster: 32, dpr: [1, 1.5], bloom: false, grain: false, parallax: true, animateCamera: true, pointerGlow: false },
  high: { nodesPerCluster: 80, dpr: [1, 1.5], bloom: true, grain: true, parallax: true, animateCamera: true, pointerGlow: true },
}

export function pickQuality(env: { webgl: boolean; reducedMotion: boolean; narrow: boolean; cores: number }): Quality {
  if (!env.webgl) return 'off'
  if (env.narrow || env.cores <= 4) return 'low'
  return 'high'
}

export function motionFlags(q: Exclude<Quality, 'off'>, reducedMotion: boolean) {
  if (reducedMotion) return { parallax: false, animateCamera: false }
  return { parallax: QUALITY[q].parallax, animateCamera: QUALITY[q].animateCamera }
}

/**
 * Runtime fallback when the frame rate stays low: high → low, and low stays low.
 * A slow stretch (shader compile, busy tab, battery saver, fast scroll) must never
 * remove the background for good; 'off' is reserved for browsers without WebGL.
 */
export function nextTier(q: Quality): Quality {
  return q === 'high' ? 'low' : q
}
