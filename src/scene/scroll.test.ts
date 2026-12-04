import { describe, expect, it } from 'vitest'
import { cameraStop, scrollToStop } from './scroll'

// Reference line = scrollY + viewportH * 0.5
const tops = [0, 1000, 1800, 3000]
const H = 800

describe('scrollToStop', () => {
  it('is 0 while the reference line is above the first top', () => {
    expect(scrollToStop([200, 900], 0, 100)).toBe(0)
  })
  it('is k when the line is exactly at tops[k]', () => {
    tops.forEach((top, k) => expect(scrollToStop(tops, top - H / 2, H)).toBeCloseTo(k, 9))
  })
  it('is k + 0.5 halfway between tops', () => {
    expect(scrollToStop(tops, 1400 - H / 2, H)).toBeCloseTo(1.5, 9)
    expect(scrollToStop(tops, 2400 - H / 2, H)).toBeCloseTo(2.5, 9)
  })
  it('clamps past the last top', () => {
    expect(scrollToStop(tops, 99999, H)).toBe(tops.length - 1)
  })
  it('never decreases as scrollY grows', () => {
    let prev = -Infinity
    for (let y = -500; y < 4000; y += 7) {
      const s = scrollToStop(tops, y, H)
      expect(s).toBeGreaterThanOrEqual(prev)
      prev = s
    }
  })
  it('handles an empty list', () => {
    expect(scrollToStop([], 100, H)).toBe(0)
  })
})

describe('cameraStop', () => {
  it('follows the scroll continuously normally', () => {
    expect(cameraStop(2.4, false)).toBe(2.4)
  })
  it('cuts to the nearest stop under reduced motion', () => {
    expect(cameraStop(2.4, true)).toBe(2)
    expect(cameraStop(2.6, true)).toBe(3)
  })
})
