/**
 * Maps scroll position to a continuous stop index.
 * sectionTops: document-relative anchor lines of the [data-stop] sections, in stop order.
 * The reference line is the vertical middle of the viewport.
 */
export function scrollToStop(sectionTops: number[], scrollY: number, viewportH: number): number {
  const n = sectionTops.length
  if (n === 0) return 0
  const line = scrollY + viewportH * 0.5
  if (line <= sectionTops[0]) return 0
  for (let k = 0; k < n - 1; k++) {
    const a = sectionTops[k]
    const b = sectionTops[k + 1]
    if (line < b) return b > a ? k + (line - a) / (b - a) : k
  }
  return n - 1
}

/** The stop the camera should frame: continuous normally, snapped (cut, no flight) under reduced motion. */
export function cameraStop(stop: number, reducedMotion: boolean): number {
  return reducedMotion ? Math.round(stop) : stop
}
