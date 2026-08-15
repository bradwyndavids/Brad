# Mtanzani Excavating Diamond Dealer — Corporate Website

Static multi-page website for Mtanzani Excavating Diamond Dealer (Pty) Ltd, built from the
company's official profile (brand palette, logo and team photography).

## Structure

- `src/` — source: page content (`src/content/*.html`), shared header/footer partials, the
  page shell (`src/layout.html`) and per-page SEO metadata (`src/data/pages.js`).
- `public/` — generated output. This is what gets deployed; don't edit it by hand, it's
  overwritten on every build. `public/assets/` (CSS, JS, images) is static and copied as-is.
- `build.js` — no-dependency Node script that assembles `src/` into `public/`, and generates
  `sitemap.xml` / `robots.txt`.

## Build

```
node build.js
```

## Preview locally

```
cd public && python3 -m http.server 8000
```
