import { describe, expect, it } from 'vitest'
import { generateNetwork, type Vec3 } from './network'

const stopIds = ['hero', 'about', 'limaze', 'ai-academy', 'ufaz', 'projects', 'contact']
const subs = ['a', 'b', 'c', 'd', 'e', 'f']
const opts = { seed: 2609, stopIds, nodesPerCluster: 40, projectSubclusters: subs, linkDistance: 2.2 }
const dist = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

describe('generateNetwork', () => {
  it('is deterministic for a seed and differs across seeds', () => {
    expect(generateNetwork(opts)).toEqual(generateNetwork(opts))
    expect(generateNetwork({ ...opts, seed: 1 })).not.toEqual(generateNetwork({ ...opts, seed: 2 }))
  })

  it('has one cluster per stop plus project sub-clusters', () => {
    const net = generateNetwork(opts)
    expect(net.clusters).toHaveLength(stopIds.length + subs.length)
    expect(net.clusters.slice(0, stopIds.length).map((c) => c.id)).toEqual(stopIds)
    for (const c of net.clusters.slice(0, stopIds.length)) expect(c.parent).toBeUndefined()
    for (const c of net.clusters.slice(stopIds.length)) expect(c.parent).toBe('projects')
  })

  it('keeps nodes inside their cluster', () => {
    const net = generateNetwork(opts)
    expect(net.nodes.length).toBeGreaterThan(0)
    for (const n of net.nodes) {
      const c = net.clusters[n.cluster]
      expect(dist(n.position, c.center)).toBeLessThanOrEqual(c.radius + 1e-9)
    }
  })

  it('only links nodes closer than linkDistance, without self or duplicate edges', () => {
    const net = generateNetwork(opts)
    expect(net.edges.length).toBeGreaterThan(0)
    const seen = new Set<string>()
    for (const [i, j] of net.edges) {
      expect(i).not.toBe(j)
      expect(dist(net.nodes[i].position, net.nodes[j].position)).toBeLessThan(opts.linkDistance)
      const key = i < j ? `${i}-${j}` : `${j}-${i}`
      expect(seen.has(key)).toBe(false)
      seen.add(key)
    }
  })

  it('bridges each consecutive pair of stop clusters', () => {
    const net = generateNetwork(opts)
    expect(net.bridges).toHaveLength(stopIds.length - 1)
    net.bridges.forEach(([i, j], k) => {
      expect(net.nodes[i].cluster).toBe(k)
      expect(net.nodes[j].cluster).toBe(k + 1)
    })
  })

  it('lays stop clusters along a winding path that alternates sides', () => {
    const net = generateNetwork(opts)
    const centers = net.clusters.slice(0, stopIds.length).map((c) => c.center)
    for (let k = 0; k < centers.length - 1; k++) {
      const d = dist(centers[k], centers[k + 1])
      expect(d).toBeGreaterThanOrEqual(6)
      expect(d).toBeLessThanOrEqual(16)
      expect(Math.sign(centers[k][0])).not.toBe(Math.sign(centers[k + 1][0]))
    }
  })
})
