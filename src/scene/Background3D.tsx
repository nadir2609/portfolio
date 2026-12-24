import { PerformanceMonitor } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Component, useMemo, useState, type ReactNode, type RefObject } from 'react'
import { QUALITY, motionFlags, nextTier, pickQuality, type Quality } from './quality'
import { Scene } from './Scene'

class SceneErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    console.warn('3D background disabled:', error)
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export type Background3DProps = { stopRef: RefObject<number>; activeProject: string | null }

/** Fixed full-screen 3D layer behind the content. Renders nothing when WebGL is unavailable. */
export default function Background3D({ stopRef, activeProject }: Background3DProps) {
  const [ready, setReady] = useState(false)
  const env = useMemo(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const quality = pickQuality({
      webgl: hasWebGL(),
      reducedMotion,
      narrow: window.innerWidth < 768,
      cores: navigator.hardwareConcurrency ?? 4,
    })
    // Narrow screens get a wider lens so the focused cluster fits above the text.
    const fov = window.innerWidth < 768 ? 62 : 45
    return { quality, reducedMotion, fov }
  }, [])

  // Runtime fallback: if the frame rate stays low, step down from high to low (never to off).
  const [tier, setTier] = useState<Quality>(env.quality)

  if (tier === 'off') return null
  const settings = QUALITY[tier]
  const motion = motionFlags(tier, env.reducedMotion)

  return (
    <div className={`scene-layer${ready ? ' ready' : ''}`} aria-hidden>
      <SceneErrorBoundary>
        <Canvas
          dpr={settings.dpr}
          camera={{ fov: env.fov, near: 0.1, far: 80 }}
          // alpha: false makes three clear to opaque black; the scene is pure additive light on it, and
          // .scene-layer adds it onto the page with mix-blend-mode. With alpha: true the canvas held
          // colour at alpha 0, which GPU compositors (e.g. Chrome on D3D11) drop: invisible background.
          gl={{ antialias: !settings.bloom, alpha: false, powerPreference: 'high-performance' }}
          style={{ pointerEvents: 'none' }}
        >
          <PerformanceMonitor bounds={() => [30, 55]} flipflops={2} onDecline={() => setTier((t) => nextTier(t))} />
          <Scene
            settings={settings}
            motion={motion}
            stopRef={stopRef}
            activeProject={activeProject}
            onReady={() => setReady(true)}
          />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  )
}
