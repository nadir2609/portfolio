import { profile } from '../data/profile'
import { stopIndex } from '../data/stops'
import { ContactActions } from './ContactActions'

export function Hero() {
  return (
    <header className="section hero" data-stop={stopIndex('hero')} id="top">
      <div className="hero-inner">
        <h1>{profile.name}</h1>
        <p className="role">{profile.role}</p>
        <p className="tagline">{profile.tagline}</p>
        <p className="location">{profile.location}</p>
        <ContactActions />
      </div>
      <span className="scroll-hint" aria-hidden>
        Scroll ↓
      </span>
    </header>
  )
}
