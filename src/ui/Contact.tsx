import { profile } from '../data/profile'
import { stopIndex } from '../data/stops'
import { ContactActions } from './ContactActions'

export function Contact() {
  return (
    <section className="section contact" data-stop={stopIndex('contact')} id="contact" aria-labelledby="contact-title">
      <div className="contact-inner">
        <p className="eyebrow">Contact</p>
        <h2 className="section-title" id="contact-title">
          Let's build something together
        </h2>
        <p>
          I'm looking for AI Engineer roles where I can design, build and ship LLM, agent and automation systems.
          The fastest way to reach me is email: {profile.email}.
        </p>
        <ContactActions />
      </div>
    </section>
  )
}
