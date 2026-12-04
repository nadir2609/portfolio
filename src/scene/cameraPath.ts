import { CatmullRomCurve3, Vector3 } from 'three'
import type { Cluster, Vec3 } from './network'

export type CameraPose = { position: Vec3; target: Vec3 }

/** Camera sits left of and in front of the focused cluster, so the cluster reads right of centre. */
export const CAMERA_OFFSET: Vec3 = [-2.8, 0.6, 7]

const curves = new WeakMap<Cluster[], { curve: CatmullRomCurve3 | null; first: Vec3; n: number }>()

function curveFor(clusters: Cluster[]) {
  let entry = curves.get(clusters)
  if (!entry) {
    const stops = clusters.filter((c) => !c.parent)
    entry = {
      curve: stops.length > 1 ? new CatmullRomCurve3(stops.map((c) => new Vector3(...c.center))) : null,
      first: stops[0]?.center ?? [0, 0, 0],
      n: stops.length,
    }
    curves.set(clusters, entry)
  }
  return entry
}

/** t is a continuous stop index: 0 = first stop cluster, n-1 = last. Clamped. */
export function cameraPoseAt(clusters: Cluster[], t: number): CameraPose {
  const { curve, first, n } = curveFor(clusters)
  let target: Vec3 = first
  if (curve) {
    const u = Math.min(Math.max(t, 0), n - 1) / (n - 1)
    const p = curve.getPoint(u)
    target = [p.x, p.y, p.z]
  }
  return {
    target,
    position: [target[0] + CAMERA_OFFSET[0], target[1] + CAMERA_OFFSET[1], target[2] + CAMERA_OFFSET[2]],
  }
}
