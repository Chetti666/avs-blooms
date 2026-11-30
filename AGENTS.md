# AGENTS.md

## What this is

Static single-page marketing site for AVS Blooms (Spanish, `es-CL`) built with
Next.js 16 App Router and exported as static HTML (`output: 'export'`). No server,
database, or API routes. GitHub Actions builds `out/` and publishes it to GitHub
Pages on every push to `main`.

## Commands

```bash
npm install
npm run dev       # http://localhost:3000
npm run build     # static export to out/
npm run preview   # serves out/ at http://localhost:4173 (needs Python 3)
```

There is no test or lint script. `next build` runs the TypeScript check.

## Layout

- `app/layout.tsx` — `<html lang="es">`, metadata/OG, viewport, `<link>` to the global CSS.
- `app/page.tsx` — server component that composes the sections.
- `app/sitemap.ts`, `app/robots.ts`, `app/not-found.tsx` — generated SEO routes and `404.html`.
- `components/` — one component per section. `Journey.tsx` and `SpecimenCarousel.tsx` are the only `'use client'` islands.
- `components/icons/` — inline SVG symbols and dispatch icons.
- `lib/specimens.ts` — single source for the 7 varieties (name, image, alt, ficha, source).
- `lib/route.tsx` — export steps, dispatch keys and technical sources.
- `lib/asset.ts` — prefixes runtime-built asset paths with the base path.
- `lib/site.ts` — canonical site URL.
- `public/styles.css` — the whole stylesheet, served as-is.
- `public/assets/` — photos, logos and favicon.
- `public/*.webp` — flower renders (`*-3d.webp`) and film sprite sheets (`pelicula-{amplio,vertical}-0..9.webp`).

## Gotchas

- **basePath:** Pages serves the project at `/avs-blooms`. `next.config.mjs` reads
  `NEXT_PUBLIC_BASE_PATH` (the workflow sets it to `/avs-blooms`; local builds
  default to empty). Any asset path built at runtime — film sheets, specimen
  images, logos — must go through `asset()`. Paths rendered in JSX from
  `lib/` data already use it.
- **CSS lives in `public/`:** it is linked with `<link>` in `app/layout.tsx`, not
  imported, so its relative `url('assets/...')` keeps resolving against
  `/avs-blooms/styles.css`. Do not move it to `app/globals.css` without rewriting
  every `url()`; Next does not apply `basePath` to CSS URLs.
- **Film sequence is hardcoded:** `Journey.tsx` assumes `framesPerSheet = 18`,
  `frameCount = 172`, a 3×6 grid per sheet, and
  `pelicula-<profile>-<n>.webp` filenames. Regenerating frames requires matching
  all of these.
- **Breakpoints differ:** JS switches to the vertical film profile at 760px (or
  ≤1200px with a coarse pointer), while CSS switches at 700px. Update both when
  changing the mobile breakpoint.
- **Header theme:** `data-theme="light|dark"` on full-width sections drives the
  fixed header's `is-light` class from the `Journey` effect. Add it to new
  sections that need the light header.
- **`.motion` is post-hydration:** the effect adds `.motion` to `<html>`; all
  scroll-driven CSS depends on it. The carousel buttons start `disabled` and are
  enabled after hydration, so the collection does not work without JS.
- **Carousel order:** driven by `lib/specimens.ts`. Adding or reordering entries
  updates picker, figures and ficha together — no index syncing needed.
- **URLs are hardcoded:** `lib/site.ts`, canonical/OG in `app/layout.tsx`, and
  `app/sitemap.ts` all point to `https://diseno-lab.github.io/avs-blooms/`.
  Update them together if the domain changes.
- **No cache busting:** Next hashes its own assets; `styles.css` is served from
  `public/` and may need a manual cache header change if it is ever edited.
- Keep all user-facing copy, alt text, and ARIA labels in Spanish.

## Verify

Run `npm run build` and `npm run preview`, then open the page at desktop and
≤700px widths. Test with `prefers-reduced-motion: reduce` (motion is opt-in in
that mode) and with JS disabled. Check nav anchors, carousel click/drag/keyboard,
ficha open/close and focus return, the film canvas, and the light header on the
collection.
