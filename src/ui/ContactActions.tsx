import { profile } from '../data/profile'
import { DownloadIcon, GitHubIcon, LinkedInIcon, MailIcon } from './Icons'

/** The four primary actions, in spec order: Download CV, Email, LinkedIn, GitHub. */
export function ContactActions() {
  return (
    <div className="actions">
      <a className="btn btn-primary" href={profile.links.cv} download="Nadir_Askarov_CV.pdf">
        <DownloadIcon />
        Download CV
      </a>
      <a className="btn" href={`mailto:${profile.email}`}>
        <MailIcon />
        Email
      </a>
      <a className="btn" href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">
        <LinkedInIcon />
        LinkedIn
      </a>
      <a className="btn" href={profile.links.github} target="_blank" rel="noopener noreferrer">
        <GitHubIcon />
        GitHub
      </a>
    </div>
  )
}
