# AGENTS.md

## What this is

Static single-page marketing site for AVS Blooms (Spanish, `es-CL`). No package manager, build, test, lint, or CI. Plain HTML/CSS/JS with classic deferred globals — no modules or bundler. GitHub Pages publishes the repo root of `main` directly, so every push is production. Open `index.html` in a browser, or serve locally with `python -m http.server 8000`.

## Layout

- `index.html` — markup, all copy, SEO/Open Graph metadata, inline SVG icons, specimen detail templates.
- `styles.css` — all styling; main mobile breakpoint is 700px (plus 900/440px for the dispatch grid).
- `scroll.js` — hero film canvas, parallax, header theme switching, export-route progress.
- `carrusel.js` — collection carousel, drag/keyboard handling, detail `<dialog>`.
- Root `*.webp` — flower renders and `pelicula-{amplio,vertical}-0..9.webp` film sprite sheets.
- `assets/` — photos, logos, and favicon used by CSS/HTML.

## Gotchas

- **Cache busting:** `index.html` appends `?v=N` to `styles.css`, `scroll.js`, and `carrusel.js`. Bump the relevant version when editing one, or GitHub Pages/browser caches will serve stale files.
- **Carousel order is index-based:** `.specimen` figures, `.specimen-picker` buttons, and `.specimen-facts` templates must stay in the same order. Picker text becomes the dialog title. Buttons start `disabled`; JS enables them, so the collection does not work without JS.
- **Film sequence is hardcoded:** `scroll.js` assumes `framesPerSheet = 18`, `frameCount = 172`, a 3×6 grid per sheet, and `pelicula-<profile>-<n>.webp` filenames. Regenerating frames requires matching all of these.
- **Breakpoints differ:** JS switches to the vertical film profile at 760px (or ≤1200px with a coarse pointer), while CSS switches at 700px. Update both when changing the mobile breakpoint.
- **Header theme:** `data-theme="light|dark"` on full-width sections drives the fixed header's `is-light` class via `scroll.js`. Add it to new sections that need the light header.
- **URLs are hardcoded:** canonical, `og:url`, `og:image`, and `sitemap.xml` all point to `https://diseno-lab.github.io/avs-blooms/`. Update all together if the domain changes.
- **Dead files:** `orbita.js`, `orbita-ruscus.bin`, `assets/campo-en-flor.mp4`, `movil-*.jpg`, `*-tallo.webp`, and `assets/{peonia,protea}.webp` are unreferenced. `index.html` loads only `scroll.js` and `carrusel.js`. The README's claim that `scroll.js` controls "the video" is stale — it drives canvas sprite frames.
- Keep all user-facing copy, alt text, and ARIA labels in Spanish.

## Verify

No automated checks. Open the page at desktop and ≤700px widths, and test with `prefers-reduced-motion: reduce` (motion is opt-in in that mode). Check nav anchors, carousel click/drag/keyboard, and dialog close.
