# Nadir Askarov · 3D Portfolio

A scroll-driven 3D portfolio. A glowing "AI brain" network sits behind the page, and as you scroll, the camera
flies from cluster to cluster: one stop per section and per timeline entry.

**Live:** https://nadir-askarov.vercel.app

![Preview](public/og.jpg)

## Stack

React 19 · TypeScript · Vite · three.js · React Three Fiber · @react-three/postprocessing · Vitest · Playwright

- The network is generated procedurally from a fixed seed (`src/scene/network.ts`). There are no 3D model files.
- Scroll position maps to a continuous stop index (`src/scene/scroll.ts`), which maps to a camera pose on a
  spline through the cluster centres (`src/scene/cameraPath.ts`).
- Quality tiers (`src/scene/quality.ts`) give phones a lighter scene. Without WebGL the page falls back to a
  static gradient, and with `prefers-reduced-motion` the camera stops animating.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests (Vitest)
npm run e2e        # browser tests (Playwright; run `npx playwright install chromium` once)
npm run build      # production build → dist/
npm run og         # regenerate public/og.jpg (link-preview image)
```

## Edit the content

All personal content lives in `src/data/`:

| File | What it holds |
| --- | --- |
| `profile.ts` | name, role, tagline, About text, skills, languages, links, photo |
| `timeline.ts` | experience and education entries |
| `projects.ts` | featured projects (with detail panels) and the "More on GitHub" list |

**Add a timeline entry** by adding an object to `timeline.ts`. It automatically gets its own section and
camera stop (`src/data/stops.ts` derives stops from the timeline).

**Add a photo** by putting it at `public/photo.jpg` and setting `photoSrc: '/photo.jpg'` in `profile.ts`.
Until then the About section shows an "NA" monogram.

## Credits

The scroll-driven camera idea is inspired by [Sen's 3D résumé](https://github.com/dayinji/sen-3d-resume) (MIT).
No code or assets are reused from it.
