# AVS Blooms

Sitio de presentación de flores y follajes chilenos para exportación.

- [Ver sitio](https://diseno-lab.github.io/avs-blooms/)
- Next.js (App Router) con export estático; se publica en GitHub Pages.

## Desarrollo

```bash
npm install
npm run dev
```

Abre `http://localhost:3000`.

## Build estático

```bash
npm run build
npm run preview
```

`npm run build` genera `out/`. `npm run preview` lo sirve en `http://localhost:4173`
(requiere Python 3).

## Publicación

Cada push a `main` ejecuta `.github/workflows/deploy.yml`, que construye con
`NEXT_PUBLIC_BASE_PATH=/avs-blooms` y publica `out/` en GitHub Pages.

Requisito único: **Settings → Pages → Source = GitHub Actions**.

## Contenido y metadatos

- `app/layout.tsx`: metadatos SEO y Open Graph.
- `lib/site.ts`: URL pública canónica.
- `lib/specimens.ts`: variedades y fichas técnicas.
- `lib/route.tsx`: pasos de exportación y claves de despacho.

Si se conecta un dominio propio, actualiza `lib/site.ts`, `NEXT_PUBLIC_BASE_PATH`
en el workflow y la configuración de Pages.
