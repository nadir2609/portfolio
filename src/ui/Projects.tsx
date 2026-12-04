import { featuredProjects, moreProjects } from '../data/projects'
import { stopIndex } from '../data/stops'

type Props = {
  onOpen: (slug: string) => void
  onHover: (slug: string | null) => void
}

export function Projects({ onOpen, onHover }: Props) {
  return (
    <section className="section projects" data-stop={stopIndex('projects')} id="projects" aria-labelledby="projects-title">
      <p className="eyebrow">Selected work</p>
      <h2 className="section-title" id="projects-title">
        Projects
      </h2>
      <div className="project-grid">
        {featuredProjects.map((p, i) => (
          <button
            type="button"
            className="project-card"
            key={p.slug}
            data-slug={p.slug}
            aria-haspopup="dialog"
            onClick={() => onOpen(p.slug)}
            onMouseEnter={() => onHover(p.slug)}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onHover(p.slug)}
            onBlur={() => onHover(null)}
          >
            <span className="num">{String(i + 1).padStart(2, '0')}</span>
            <h3>{p.title}</h3>
            <p>{p.oneLiner}</p>
            <ul className="chips">
              {p.stack.slice(0, 4).map((s) => (
                <li className="chip" key={s}>
                  {s}
                </li>
              ))}
            </ul>
            {p.codeOnRequest && <span className="private">Private repo · Code available on request</span>}
            <span className="more">View details →</span>
          </button>
        ))}
      </div>

      <div className="more-projects">
        <h3>More on GitHub</h3>
        <ul>
          {moreProjects.map((p) => (
            <li key={p.repoUrl}>
              <a href={p.repoUrl} target="_blank" rel="noopener noreferrer">
                <strong>{p.title}</strong>
                <span>{p.oneLiner}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
