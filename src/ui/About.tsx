import { useState } from 'react'
import { profile } from '../data/profile'
import { stopIndex } from '../data/stops'

function Avatar() {
  const [failed, setFailed] = useState(false)
  const showImg = profile.photoSrc && !failed
  return (
    <div className="avatar">
      {showImg ? (
        <img src={profile.photoSrc!} alt={`Photo of ${profile.name}`} onError={() => setFailed(true)} />
      ) : (
        <span aria-label={`${profile.name} monogram`}>NA</span>
      )}
    </div>
  )
}

export function About() {
  return (
    <section className="section about" data-stop={stopIndex('about')} id="about" aria-labelledby="about-title">
      <div className="panel about-card">
        <div className="about-head">
          <Avatar />
          <div>
            <p className="eyebrow">About</p>
            <h2 className="section-title" id="about-title">
              Building AI that ships
            </h2>
          </div>
        </div>
        {profile.about.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <div className="skills">
          {profile.skills.map((g) => (
            <div key={g.label}>
              <h3>{g.label}</h3>
              <ul className="chips">
                {g.items.map((s) => (
                  <li className="chip" key={s}>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="languages">Languages: {profile.languages.join(' · ')}</p>
      </div>
    </section>
  )
}
