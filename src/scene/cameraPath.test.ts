import { describe, expect, it } from 'vitest'
import { CAMERA_OFFSET, cameraPoseAt } from './cameraPath'
import type { Cluster } from './network'

const clusters: Cluster[] = [
  { id: 'a', center: [-3, 0, 0], radius: 2 },
  { id: 'b', center: [3, 1, -8], radius: 2 },
  { id: 'c', center: [-3, -1, -16], radius: 2 },
  { id: 'sub', center: [10, 10, 10], radius: 1, parent: 'c' },
  { id: 'd', center: [3, 0, -24], radius: 2 },
]
const stops = clusters.filter((c) => !c.parent)
const close = (a: number[], b: number[]) => a.forEach((v, i) => expect(v).toBeCloseTo(b[i], 6))

describe('cameraPoseAt', () => {
  it('targets the cluster center at integer t, offset by CAMERA_OFFSET', () => {
    stops.forEach((c, k) => {
      const pose = cameraPoseAt(clusters, k)
      close(pose.target, c.center)
      close(pose.position, c.center.map((v, i) => v + CAMERA_OFFSET[i]))
    })
  })

  it('clamps t outside the range', () => {
    expect(cameraPoseAt(clusters, -1)).toEqual(cameraPoseAt(clusters, 0))
    expect(cameraPoseAt(clusters, stops.length + 3)).toEqual(cameraPoseAt(clusters, stops.length - 1))
  })

  it('moves continuously', () => {
    let prev = cameraPoseAt(clusters, 0).position
    for (let t = 0.01; t <= stops.length - 1; t += 0.01) {
      const p = cameraPoseAt(clusters, t).position
      expect(Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2])).toBeLessThan(0.5)
      prev = p
    }
  })
})
