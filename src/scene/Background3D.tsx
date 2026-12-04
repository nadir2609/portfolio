import { Canvas } from '@react-three/fiber'
import { Component, useMemo, useState, type ReactNode, type RefObject } from 'react'
import { QUALITY, motionFlags, pickQuality } from './quality'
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

  if (env.quality === 'off') return null
  const settings = QUALITY[env.quality]
  const motion = motionFlags(env.quality, env.reducedMotion)

  return (
    <div className={`scene-layer${ready ? ' ready' : ''}`} aria-hidden>
      <SceneErrorBoundary>
        <Canvas
          dpr={settings.dpr}
          camera={{ fov: env.fov, near: 0.1, far: 80 }}
          gl={{ antialias: !settings.bloom, alpha: true, powerPreference: 'high-performance' }}
          style={{ pointerEvents: 'none' }}
        >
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
