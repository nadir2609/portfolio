import { describe, expect, it } from 'vitest'
import { QUALITY, motionFlags, nextTier, pickQuality } from './quality'

const base = { webgl: true, reducedMotion: false, narrow: false, cores: 8 }

describe('pickQuality', () => {
  it('is off without WebGL', () => {
    expect(pickQuality({ ...base, webgl: false })).toBe('off')
  })
  it('is low on narrow screens or weak CPUs', () => {
    expect(pickQuality({ ...base, narrow: true })).toBe('low')
    expect(pickQuality({ ...base, cores: 4 })).toBe('low')
  })
  it('is high otherwise', () => {
    expect(pickQuality(base)).toBe('high')
  })
  it('does not change tier for reduced motion', () => {
    expect(pickQuality({ ...base, reducedMotion: true })).toBe('high')
  })
})

describe('QUALITY', () => {
  it('keeps the low tier light', () => {
    expect(QUALITY.low.grain).toBe(false)
    expect(QUALITY.low.bloom).toBe(false)
    expect(QUALITY.low.dpr[1]).toBeLessThanOrEqual(1.5)
    expect(QUALITY.low.nodesPerCluster).toBeLessThanOrEqual(40)
  })
  it('gives the high tier a rich network', () => {
    expect(QUALITY.high.nodesPerCluster).toBeGreaterThanOrEqual(60)
    expect(QUALITY.high.nodesPerCluster).toBeLessThanOrEqual(120)
  })
})

describe('motionFlags', () => {
  it('turns off parallax and camera animation for reduced motion', () => {
    expect(motionFlags('high', true)).toEqual({ parallax: false, animateCamera: false })
  })
  it('uses the tier settings otherwise', () => {
    expect(motionFlags('high', false)).toEqual({
      parallax: QUALITY.high.parallax,
      animateCamera: QUALITY.high.animateCamera,
    })
  })
})

describe('runtime fallback', () => {
  it('steps high -> low when performance declines, and never turns the background off', () => {
    expect(nextTier('high')).toBe('low')
    expect(nextTier('low')).toBe('low')
    expect(nextTier('off')).toBe('off')
  })
  it('caps the high tier pixel ratio at 1.5', () => {
    expect(QUALITY.high.dpr[1]).toBeLessThanOrEqual(1.5)
  })
})
