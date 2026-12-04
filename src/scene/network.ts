import { mulberry32 } from './rng'

export type Vec3 = [number, number, number]
export type Cluster = { id: string; center: Vec3; radius: number; parent?: string }
export type NetNode = { position: Vec3; cluster: number; size: number; colorIndex: 0 | 1 | 2 }
export type Network = {
  clusters: Cluster[]
  nodes: NetNode[]
  /** Distance-based links, all shorter than linkDistance. */
  edges: [number, number][]
  /** One link per consecutive pair of stop clusters (closest pair); may exceed linkDistance. */
  bridges: [number, number][]
}

export type NetworkOptions = {
  seed: number
  stopIds: string[]
  nodesPerCluster: number
  projectSubclusters: string[]
  linkDistance: number
}

const STOP_RADIUS = 2.2
const SUB_RADIUS = 0.9
const SUB_RING = 3.4
const MAX_LINKS_PER_NODE = 3

const dist = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

export function generateNetwork(opts: NetworkOptions): Network {
  const rand = mulberry32(opts.seed)
  const clusters: Cluster[] = []

  // Stop clusters wind down the -z axis, alternating left/right of x = 0.
  let z = 0
  opts.stopIds.forEach((id, k) => {
    const side = k % 2 === 0 ? -1 : 1
    const x = side * (4.5 + rand() * 1.2)
    const y = (rand() - 0.5) * 1.5
    if (k > 0) z -= 9 + rand() * 2
    clusters.push({ id, center: [x, y, z], radius: STOP_RADIUS })
  })

  // Project sub-clusters on a ring around the projects cluster.
  const projects = clusters.find((c) => c.id === 'projects')
  if (projects) {
    const n = opts.projectSubclusters.length
    opts.projectSubclusters.forEach((id, i) => {
      const a = (i / n) * Math.PI * 2 + rand() * 0.3
      const [cx, cy, cz] = projects.center
      clusters.push({
        id,
        parent: 'projects',
        center: [cx + Math.cos(a) * SUB_RING, cy + Math.sin(a) * SUB_RING * 0.7, cz + (rand() - 0.5) * 2],
        radius: SUB_RADIUS,
      })
    })
  }

  const nodes: NetNode[] = []
  clusters.forEach((c, ci) => {
    const count = c.parent ? Math.max(6, Math.round(opts.nodesPerCluster / 3)) : opts.nodesPerCluster
    for (let i = 0; i < count; i++) {
      let p: Vec3
      do {
        p = [rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1]
      } while (p[0] * p[0] + p[1] * p[1] + p[2] * p[2] > 1)
      nodes.push({
        position: [c.center[0] + p[0] * c.radius, c.center[1] + p[1] * c.radius, c.center[2] + p[2] * c.radius],
        cluster: ci,
        size: 0.04 + rand() * 0.08,
        colorIndex: Math.floor(rand() * 3) as 0 | 1 | 2,
      })
    }
  })

  // Each node links to its few nearest neighbours within linkDistance.
  const edges: [number, number][] = []
  const seen = new Set<number>()
  const N = nodes.length
  for (let i = 0; i < N; i++) {
    const near: { j: number; d: number }[] = []
    for (let j = 0; j < N; j++) {
      if (j === i) continue
      const d = dist(nodes[i].position, nodes[j].position)
      if (d < opts.linkDistance) near.push({ j, d })
    }
    near.sort((a, b) => a.d - b.d)
    for (const { j } of near.slice(0, MAX_LINKS_PER_NODE)) {
      const key = i < j ? i * N + j : j * N + i
      if (seen.has(key)) continue
      seen.add(key)
      edges.push(i < j ? [i, j] : [j, i])
    }
  }

  const bridges: [number, number][] = []
  for (let k = 0; k < opts.stopIds.length - 1; k++) {
    let best: [number, number] = [-1, -1]
    let bestD = Infinity
    for (let i = 0; i < N; i++) {
      if (nodes[i].cluster !== k) continue
      for (let j = 0; j < N; j++) {
        if (nodes[j].cluster !== k + 1) continue
        const d = dist(nodes[i].position, nodes[j].position)
        if (d < bestD) {
          bestD = d
          best = [i, j]
        }
      }
    }
    bridges.push(best)
  }

  return { clusters, nodes, edges, bridges }
}
