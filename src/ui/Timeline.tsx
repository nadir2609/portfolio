import { stopIndex } from '../data/stops'
import { timeline } from '../data/timeline'

export function Timeline() {
  return (
    <section className="timeline" id="experience" aria-labelledby="timeline-title">
      <div className="section timeline-head">
        <p className="eyebrow">Experience & Education</p>
        <h2 className="section-title" id="timeline-title">
          The path so far
        </h2>
      </div>
      {timeline.map((t) => (
        <article className="section timeline-entry" key={t.id} data-stop={stopIndex(t.id)}>
          <div className="panel timeline-card">
            <p className="period">{t.period}</p>
            <h3>{t.org}</h3>
            <p className="role">{t.role}</p>
            {t.details.length > 0 && (
              <ul>
                {t.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            )}
          </div>
        </article>
      ))}
    </section>
  )
}
