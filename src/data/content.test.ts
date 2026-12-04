import { describe, expect, it } from 'vitest'
import { profile } from './profile'
import { timeline } from './timeline'
import { featuredProjects, moreProjects } from './projects'
import { STOPS, stopIndex } from './stops'

// Any Azerbaijani mobile number, in common spellings. (The real one must never appear in source.)
const AZ_PHONE = /(?<!\d)(?:\+?994[\s-]*|\(?0)\(?(?:10|50|51|55|60|70|77|99)\)?[\s-]*\d{3}[\s-]*\d{2}[\s-]*\d{2}(?!\d)/
const REPO_URL = /^https:\/\/github\.com\/nadir2609\/[\w.-]+$/
const EXCLUDED = [
  'baku-jobhunt',
  'AI-Academy-Final-Project',
  'Driving-Experience',
  'ufaz-s5-grade-calculator',
  'claude-code-repos',
  'style-tts2',
]

describe('content', () => {
  it('featured projects are the six from the spec, in order', () => {
    expect(featuredProjects.map((p) => p.slug)).toEqual([
      'claimlens',
      'ai-meeting-assistant',
      'azvoice',
      'upwork-job-alert-bot',
      'email-agent',
      'ai-research-assistant',
    ])
  })

  it('each featured project has exactly one of repoUrl / codeOnRequest', () => {
    for (const p of featuredProjects) {
      if (p.slug === 'ai-meeting-assistant') {
        expect(p.codeOnRequest).toBe(true)
        expect(p.repoUrl).toBeUndefined()
      } else {
        expect(p.codeOnRequest).toBeUndefined()
        expect(p.repoUrl).toMatch(REPO_URL)
      }
    }
  })

  it('every featured project is fully filled', () => {
    for (const p of featuredProjects) {
      expect(p.title.length).toBeGreaterThan(0)
      expect(p.oneLiner.length).toBeGreaterThan(0)
      expect(p.summary.length).toBeGreaterThan(0)
      expect(p.howItWorks.length).toBeGreaterThanOrEqual(3)
      expect(p.howItWorks.length).toBeLessThanOrEqual(5)
      expect(p.highlights.length).toBeGreaterThanOrEqual(2)
      expect(p.highlights.length).toBeLessThanOrEqual(4)
      expect(p.stack.length).toBeGreaterThanOrEqual(3)
    }
  })

  it('more projects are the four from the spec', () => {
    const expected = [
      'Customer Retention Engine',
      'YouTube Video AI Assistant',
      'Virtual Keyboard',
      'Insurance Policy Mapping',
    ]
    expect(moreProjects).toHaveLength(4)
    moreProjects.forEach((p, i) => {
      expect(p.title).toContain(expected[i])
      expect(p.repoUrl).toMatch(REPO_URL)
      expect(p.oneLiner.length).toBeGreaterThan(0)
    })
  })

  it('timeline is Limaze, AI Academy, UFAZ', () => {
    expect(timeline.map((t) => t.id)).toEqual(['limaze', 'ai-academy', 'ufaz'])
    expect(timeline.map((t) => t.period)).toEqual([
      'Aug 2026 – Oct 2026',
      'Sep 2025 – Jul 2026',
      'Sep 2023 – Jun 2027',
    ])
  })

  it('timeline details never repeat the role line', () => {
    for (const t of timeline) {
      for (const d of t.details) {
        expect(d.toLowerCase()).not.toContain(t.role.toLowerCase())
        expect(d.toLowerCase()).not.toContain('degree, in progress')
      }
    }
  })

  it('stops derive from timeline', () => {
    expect(STOPS.map((s) => s.id)).toEqual([
      'hero',
      'about',
      'limaze',
      'ai-academy',
      'ufaz',
      'projects',
      'contact',
    ])
    expect(stopIndex('ufaz')).toBe(4)
  })

  it('no phone number or excluded repo anywhere in content', () => {
    const json = JSON.stringify({ profile, timeline, featuredProjects, moreProjects })
    expect(json).not.toMatch(AZ_PHONE)
    for (const name of EXCLUDED) {
      expect(json.toLowerCase()).not.toContain(name.toLowerCase())
    }
  })

  it('phone pattern catches common spellings (fake number)', () => {
    for (const n of ['+994 50 123 45 67', '+994501234567', '(050) 123-45-67', '0501234567']) {
      expect(n).toMatch(AZ_PHONE)
    }
    expect('Sep 2023 – Jun 2027').not.toMatch(AZ_PHONE)
  })

  it('links are https or mailto', () => {
    expect(profile.email).toBe('nadirr2609@gmail.com')
    expect(profile.links.linkedin).toBe('https://linkedin.com/in/nadiraskarov')
    expect(profile.links.github).toBe('https://github.com/nadir2609')
    expect(profile.links.cv).toBe('/nadir_askarov_cv.pdf')
    const urls = [
      ...featuredProjects.flatMap((p) => (p.repoUrl ? [p.repoUrl] : [])),
      ...moreProjects.map((p) => p.repoUrl),
      profile.links.linkedin,
      profile.links.github,
    ]
    for (const u of urls) expect(u.startsWith('https://')).toBe(true)
  })

  it('hero copy matches the spec', () => {
    expect(profile.name).toBe('Nadir Askarov')
    expect(profile.role).toBe('AI Engineer & AI Automation')
    expect(profile.tagline).toBe('LLM apps · AI agents · speech AI · automation')
  })
})
