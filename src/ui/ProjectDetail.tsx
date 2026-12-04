import { useEffect, useRef } from 'react'
import { profile } from '../data/profile'
import type { FeaturedProject } from '../data/types'
import { GitHubIcon, MailIcon } from './Icons'

type Props = { project: FeaturedProject | null; onClose: () => void }

/** Modal project details. Native <dialog> gives inert background and Esc; we add scroll lock and focus return. */
export function ProjectDetail({ project, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog || !project) return
    opener.current = document.activeElement as HTMLElement | null
    if (!dialog.open) dialog.showModal()
    document.body.classList.add('modal-open')
    return () => {
      if (dialog.open) dialog.close()
      document.body.classList.remove('modal-open')
      opener.current?.focus()
    }
  }, [project])

  if (!project) return null
  const titleId = `detail-title-${project.slug}`

  return (
    <dialog
      ref={ref}
      className="detail"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClose={() => {
        // The browser closed it (e.g. Android back gesture): sync React state. Skip if it was re-opened
        // in the meantime (React StrictMode re-runs the open effect).
        if (!ref.current?.open) onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="detail-body">
        <button type="button" className="detail-close" aria-label="Close" onClick={onClose}>
          ×
        </button>
        <h2 id={titleId}>{project.title}</h2>
        <p className="summary">{project.summary}</p>
        <h3>How it works</h3>
        <ul className="points">
          {project.howItWorks.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <h3>Engineering highlights</h3>
        <ul className="points">
          {project.highlights.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <h3>Stack</h3>
        <ul className="chips">
          {project.stack.map((s) => (
            <li className="chip" key={s}>
              {s}
            </li>
          ))}
        </ul>
        <div className="actions detail-actions">
          {project.repoUrl ? (
            <a className="btn btn-primary" href={project.repoUrl} target="_blank" rel="noopener noreferrer">
              <GitHubIcon />
              View code on GitHub
            </a>
          ) : (
            <a
              className="btn btn-primary"
              href={`mailto:${profile.email}?subject=${encodeURIComponent(`Code request: ${project.title}`)}`}
            >
              <MailIcon />
              Code available on request
            </a>
          )}
        </div>
      </div>
    </dialog>
  )
}
