import { describe, expect, it } from 'vitest'
import { CAMERA_OFFSET, FRAMING, cameraPoseAt } from './cameraPath'
import { generateNetwork, type Cluster } from './network'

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

describe('fly-through clearance', () => {
  const net = generateNetwork({
    seed: 2609,
    stopIds: ['hero', 'about', 'limaze', 'ai-academy', 'ufaz', 'projects', 'contact'],
    nodesPerCluster: 80,
    projectSubclusters: ['a', 'b', 'c', 'd', 'e', 'f'],
    linkDistance: 1.5,
  })
  for (const [name, shift] of Object.entries(FRAMING)) {
    it(`keeps the camera at least 2.5 units from every node (${name} framing)`, () => {
      let min = Infinity
      for (let t = 0; t <= 6; t += 0.02) {
        const { position: p } = cameraPoseAt(net.clusters, t, shift)
        for (const n of net.nodes) {
          const d = Math.hypot(n.position[0] - p[0], n.position[1] - p[1], n.position[2] - p[2])
          if (d < min) min = d
        }
      }
      expect(min).toBeGreaterThanOrEqual(2.5)
    })
  }

  it('applies the framing shift to both position and target', () => {
    const a = cameraPoseAt(clusters, 1)
    const b = cameraPoseAt(clusters, 1, [-2, 1, 0])
    close(b.position, [a.position[0] - 2, a.position[1] + 1, a.position[2]])
    close(b.target, [a.target[0] - 2, a.target[1] + 1, a.target[2]])
  })
})
