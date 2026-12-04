import type { TimelineEntry } from './types'

// Most recent first. Each entry becomes its own camera stop (see stops.ts).
export const timeline: TimelineEntry[] = [
  {
    id: 'limaze',
    org: 'Limaze',
    role: 'AI Engineer Intern',
    period: 'Aug 2026 – Oct 2026',
    details: [
      'Developed AI-powered solutions using large language models, AI agents and workflow automation.',
      'Built AI applications and integrated models with business processes and external APIs.',
    ],
  },
  {
    id: 'ai-academy',
    org: 'AI Academy',
    role: 'AI Engineering certificate course',
    period: 'Sep 2025 – Jul 2026',
    details: ['AI Engineering certificate course, completed alongside university studies.'],
  },
  {
    id: 'ufaz',
    org: 'French-Azerbaijani University (UFAZ)',
    role: 'Bachelor of Computer Science',
    period: 'Sep 2023 – Jun 2027',
    details: ['Computer Science degree, in progress.'],
  },
]
