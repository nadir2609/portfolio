import { timeline } from './timeline'
import type { Stop } from './types'

// Ordered camera stops. Timeline entries are derived, so adding one adds a stop.
export const STOPS: Stop[] = [
  { id: 'hero', kind: 'hero' },
  { id: 'about', kind: 'about' },
  ...timeline.map((t): Stop => ({ id: t.id, kind: 'timeline' })),
  { id: 'projects', kind: 'projects' },
  { id: 'contact', kind: 'contact' },
]

export function stopIndex(id: string): number {
  const i = STOPS.findIndex((s) => s.id === id)
  if (i < 0) throw new Error(`Unknown stop: ${id}`)
  return i
}
