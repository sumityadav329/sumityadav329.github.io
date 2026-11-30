# Sumit Yadav — portfolio

Static site served by GitHub Pages at https://sumit.nirmitai.com (keep the `CNAME` file).

## Structure
- `index.html`: markup, SEO tags (Open Graph, Twitter, JSON-LD Person, canonical)
- `static/css/portfolio.css`: all styles, plus self-hosted fonts in `static/fonts/`
- `static/js/portfolio-data.js`: **all content**: projects (case studies), experience, skills, Formspree endpoint
- `static/js/portfolio-app.js`: rendering, modals, nav scroll-spy, contact form, lazy 3D loader
- `static/js/workstation-scene.js`: Three.js desk scene source (camera shots in `SHOTS`)
- `static/js/dist/workstation-scene.min.js`: bundled + minified scene (this is what the page loads)
- `static/images/`: poster fallback (`desk-scene-poster*.jpg`) and `og-image.png` (1200×630)
- `robots.txt`, `sitemap.xml`
- `tools/render-shot.html`: dev page that renders a still of any camera shot (for the poster / OG image)

## After editing the 3D scene
```
npm install
npm run build        # re-bundles static/js/dist/workstation-scene.min.js
```
Commit the rebuilt `dist` file: GitHub Pages serves the repo as-is.

## Local preview
`npm start` (Express) or `python3 -m http.server` from the repo root.
