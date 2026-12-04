import { useEffect, useRef, useState } from 'react'
import { featuredProjects } from './data/projects'
import { scrollToStop } from './scene/scroll'
import { About } from './ui/About'
import { Contact } from './ui/Contact'
import { Grain } from './ui/Grain'
import { Hero } from './ui/Hero'
import { ProjectDetail } from './ui/ProjectDetail'
import { Projects } from './ui/Projects'
import { Timeline } from './ui/Timeline'

const YEAR = new Date().getFullYear()

/** Keeps a ref updated with the continuous stop index (no React re-render per scroll frame). */
function useStopRef() {
  const stopRef = useRef(0)
  useEffect(() => {
    let tops: number[] = []
    let raf = 0
    const measure = () => {
      tops = Array.from(document.querySelectorAll<HTMLElement>('[data-stop]'))
        .sort((a, b) => Number(a.dataset.stop) - Number(b.dataset.stop))
        .map((el) => el.getBoundingClientRect().top + window.scrollY)
    }
    const update = () => {
      raf = 0
      stopRef.current = scrollToStop(tops, window.scrollY, window.innerHeight)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    const onResize = () => {
      measure()
      onScroll()
    }
    measure()
    update()
    const ro = new ResizeObserver(onResize)
    ro.observe(document.body)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])
  return stopRef
}

export default function App() {
  const stopRef = useStopRef()
  const [openSlug, setOpenSlug] = useState<string | null>(null)
  const [hoverSlug, setHoverSlug] = useState<string | null>(null)
  const openProject = featuredProjects.find((p) => p.slug === openSlug) ?? null
  void stopRef
  void hoverSlug

  return (
    <>
      <a className="skip-link" href="#about">
        Skip to content
      </a>
      <div className="vignette" aria-hidden />
      <Grain />
      <main className="content">
        <Hero />
        <About />
        <Timeline />
        <Projects onOpen={setOpenSlug} onHover={setHoverSlug} />
        <Contact />
      </main>
      <footer className="footer">© {YEAR} Nadir Askarov · Built with React Three Fiber</footer>
      <ProjectDetail project={openProject} onClose={() => setOpenSlug(null)} />
    </>
  )
}
