import { useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import {
  AddEquation,
  BufferAttribute,
  BufferGeometry,
  Color,
  CustomBlending,
  InstancedMesh,
  LineSegments,
  Object3D,
  OneFactor,
  Vector3,
  ZeroFactor,
} from 'three'
import { featuredProjects } from '../data/projects'
import { STOPS } from '../data/stops'
import { FRAMING, cameraPoseAt } from './cameraPath'
import { generateNetwork } from './network'
import { cameraStop } from './scroll'
import type { QualitySettings } from './quality'

// Pure light: add colour onto the opaque black canvas, so dark (fogged) nodes vanish instead of
// painting dark specks. The layer is added onto the CSS background with mix-blend-mode (global.css).
const LIGHT_BLEND = {
  transparent: true,
  depthWrite: false,
  toneMapped: false,
  blending: CustomBlending,
  blendEquation: AddEquation,
  blendSrc: OneFactor,
  blendDst: OneFactor,
  blendSrcAlpha: ZeroFactor,
  blendDstAlpha: OneFactor,
} as const

const PALETTE = ['#ffb36b', '#ff8a3d', '#ffd9a8'].map((c) => new Color(c))
const SEED = 2609
const LINK_DISTANCE = 1.5

export type SceneProps = {
  settings: QualitySettings
  motion: { parallax: boolean; animateCamera: boolean }
  stopRef: RefObject<number>
  activeProject: string | null
  onReady: () => void
}

function clusterTargets(
  clusters: { id: string; parent?: string }[],
  stop: number,
  activeProject: string | null,
  out: Float32Array,
) {
  const active = Math.round(stop)
  const projectsIdx = clusters.findIndex((c) => c.id === 'projects')
  for (let i = 0; i < clusters.length; i++) {
    const c = clusters[i]
    if (!c.parent) {
      out[i] = i === active ? 1 : i < active ? 0.45 : 0.16
    } else {
      const base = out[projectsIdx] ?? 0.16
      out[i] = c.id === activeProject ? 1.35 : base * 0.75
    }
  }
}

export function Scene({ settings, motion, stopRef, activeProject, onReady }: SceneProps) {
  const { camera, size } = useThree()
  const net = useMemo(
    () =>
      generateNetwork({
        seed: SEED,
        stopIds: STOPS.map((s) => s.id),
        nodesPerCluster: settings.nodesPerCluster,
        projectSubclusters: featuredProjects.map((p) => p.slug),
        linkDistance: LINK_DISTANCE,
      }),
    [settings.nodesPerCluster],
  )

  const nodesRef = useRef<InstancedMesh>(null)
  const linesRef = useRef<LineSegments>(null)
  const pointer = useRef({ x: 0, y: 0, active: false })
  // Mutable per-frame buffers live in a ref (re-created when the network changes).
  const buf = useRef<{ key: unknown; brightness: Float32Array; target: Float32Array } | null>(null)
  const phases = useMemo(() => net.nodes.map((_, i) => (i * 2.399) % (Math.PI * 2)), [net])
  const lookAt = useRef(new Vector3())
  const readyFired = useRef(false)
  const tmp = useMemo(() => ({ o: new Object3D(), c: new Color(), v: new Vector3() }), [])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = -(e.clientY / window.innerHeight) * 2 + 1
      pointer.current.active = true
    }
    const onLeave = () => (pointer.current.active = false)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  // Static instance transforms.
  useLayoutEffect(() => {
    const mesh = nodesRef.current
    if (!mesh) return
    net.nodes.forEach((n, i) => {
      tmp.o.position.set(...n.position)
      tmp.o.scale.setScalar(n.size)
      tmp.o.updateMatrix()
      mesh.setMatrixAt(i, tmp.o.matrix)
      mesh.setColorAt(i, PALETTE[n.colorIndex])
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [net, tmp])

  const lineGeometry = useMemo(() => {
    const pairs = [...net.edges, ...net.bridges]
    const pos = new Float32Array(pairs.length * 6)
    const col = new Float32Array(pairs.length * 6)
    pairs.forEach(([a, b], k) => {
      pos.set(net.nodes[a].position, k * 6)
      pos.set(net.nodes[b].position, k * 6 + 3)
    })
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setAttribute('color', new BufferAttribute(col, 3))
    return { g, pairs }
  }, [net])

  const framing = size.width < 768 ? FRAMING.phone : FRAMING.desktop

  // Place the camera at the current stop before the first frame.
  useLayoutEffect(() => {
    const pose = cameraPoseAt(net.clusters, stopRef.current ?? 0, framing)
    camera.position.set(...pose.position)
    lookAt.current.set(...pose.target)
    camera.lookAt(lookAt.current)
  }, [camera, net, stopRef, framing])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1)
    const stop = stopRef.current ?? 0
    const t = state.clock.elapsedTime
    // Reduced motion: cut between stops instead of flying with the scroll.
    const camStop = cameraStop(stop, !motion.animateCamera)

    // Camera follows the scroll-driven pose.
    const pose = cameraPoseAt(net.clusters, camStop, framing)
    const k = motion.animateCamera ? 1 - Math.exp(-dt * 3.2) : 1
    const px = motion.parallax && pointer.current.active ? pointer.current.x * 0.4 : 0
    const py = motion.parallax && pointer.current.active ? pointer.current.y * 0.25 : 0
    const drift = motion.animateCamera ? Math.sin(t * 0.25) * 0.15 : 0
    tmp.v.set(pose.position[0] + px, pose.position[1] + py + drift, pose.position[2])
    camera.position.lerp(tmp.v, k)
    tmp.v.set(...pose.target)
    lookAt.current.lerp(tmp.v, k)
    camera.lookAt(lookAt.current)

    // Cluster brightness eases toward its target.
    if (!buf.current || buf.current.key !== net) {
      buf.current = {
        key: net,
        brightness: new Float32Array(net.clusters.length).fill(0.16),
        target: new Float32Array(net.clusters.length),
      }
    }
    const { brightness, target } = buf.current
    clusterTargets(net.clusters, stop, activeProject, target)
    const kb = 1 - Math.exp(-dt * 2.5)
    for (let i = 0; i < brightness.length; i++) brightness[i] += (target[i] - brightness[i]) * kb

    // Node colours: palette × cluster brightness × pulse (+ pointer glow).
    const mesh = nodesRef.current
    if (mesh && mesh.instanceColor) {
      const aspect = size.width / Math.max(size.height, 1)
      for (let i = 0; i < net.nodes.length; i++) {
        const n = net.nodes[i]
        const pulse = motion.animateCamera ? 0.82 + 0.18 * Math.sin(t * 1.3 + phases[i]) : 1
        let b = brightness[n.cluster] * pulse * 1.35
        if (settings.pointerGlow && pointer.current.active) {
          tmp.v.set(...n.position).project(camera)
          const dx = (tmp.v.x - pointer.current.x) * aspect
          const dy = tmp.v.y - pointer.current.y
          const d2 = dx * dx + dy * dy
          if (d2 < 0.04 && tmp.v.z < 1) b += 1.6 * (1 - d2 / 0.04)
        }
        tmp.c.copy(PALETTE[n.colorIndex]).multiplyScalar(b)
        mesh.setColorAt(i, tmp.c)
      }
      mesh.instanceColor.needsUpdate = true
    }

    // Line colours follow the brighter endpoint cluster.
    const lines = linesRef.current
    if (lines) {
      const attr = lines.geometry.getAttribute('color') as BufferAttribute
      const arr = attr.array as Float32Array
      const { pairs } = lineGeometry
      for (let e = 0; e < pairs.length; e++) {
        const [a, b] = pairs[e]
        const v = Math.max(brightness[net.nodes[a].cluster], brightness[net.nodes[b].cluster]) * 0.55
        const r = 1 * v
        const g = 0.62 * v
        const bl = 0.32 * v
        arr[e * 6] = r
        arr[e * 6 + 1] = g
        arr[e * 6 + 2] = bl
        arr[e * 6 + 3] = r
        arr[e * 6 + 4] = g
        arr[e * 6 + 5] = bl
      }
      attr.needsUpdate = true
    }

    if (!readyFired.current) {
      readyFired.current = true
      onReady()
    }
  })

  return (
    <>
      {/* Fog gives depth: far clusters fade into the warm dark. */}
      <fog attach="fog" args={['#0e0a08', 9, 34]} />
      <instancedMesh ref={nodesRef} args={[undefined, undefined, net.nodes.length]} frustumCulled={false}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshBasicMaterial {...LIGHT_BLEND} />
      </instancedMesh>
      <lineSegments ref={linesRef} geometry={lineGeometry.g} frustumCulled={false}>
        <lineBasicMaterial vertexColors {...LIGHT_BLEND} />
      </lineSegments>
      {settings.bloom && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.9} luminanceThreshold={0.25} luminanceSmoothing={0.3} />
        </EffectComposer>
      )}
    </>
  )
}
