export type SkillGroup = { label: string; items: string[] }

export type Profile = {
  name: string
  role: string
  tagline: string
  location: string
  about: string[]
  skills: SkillGroup[]
  languages: string[]
  email: string
  links: { linkedin: string; github: string; cv: string }
  photoSrc: string | null
}

export type TimelineEntry = {
  id: string
  org: string
  role: string
  period: string
  details: string[]
}

export type FeaturedProject = {
  slug: string
  title: string
  oneLiner: string
  summary: string
  howItWorks: string[]
  highlights: string[]
  stack: string[]
  repoUrl?: string
  codeOnRequest?: true
}

export type MoreProject = { title: string; oneLiner: string; repoUrl: string }

export type StopKind = 'hero' | 'about' | 'timeline' | 'projects' | 'contact'
export type Stop = { id: string; kind: StopKind }
