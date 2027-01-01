## PersonalWebsite

A static personal website with multiple pages (About, Creative Works, Technical Projects, a Spots map, and more), styled with simple CSS and hosted on GitHub Pages. No runtime backend is required.

### Project Structure
- `index.html` — Home page
- `About.html` — About me
- `CreativeWorks.html` — Creative works / portfolio
- `TechnicalProjects.html` — Technical projects
- `orbit/` — Orbit showcase data, renderers, modal, and docs for Technical Works
- `javascript/` — Clock scripts
- `Spots.html` — Public map of places; loads data from `spots.json`
- `spots.json` — Data store for the map spots
- `Photos/` — Images and videos used across the site
- `css/` — Site and clock styles
- `pdfs/` — Resume, CV, and project documents

### Local Development (Preview the Site)
Serve files over HTTP for features that use `fetch` (e.g., `Spots.html`). On Windows PowerShell:
```powershell
cd C:\Users\Tyler Marino\Documents\GitHub\PersonalWebsite
python -m http.server 5500
```
Open `http://localhost:5500/` and navigate to any page.

Alternative (Node):
```bash
npx http-server -p 5500
```

### Deployment (GitHub Pages)
1. Push changes to the default branch (`master` or `main`).
2. In GitHub: Settings → Pages → set Source to your default branch.
3. Wait for the site to build, then visit the provided URL.

Keep `index.html` in the configured publishing root and commit the asset folders and updated links. Existing HTML page URLs stay the same, but direct links to PDFs at their old root paths will change to `pdfs/` paths.

### Editing Content
- HTML pages: open and edit the respective `.html` files.
- Styles: adjust `css/style.css` or `css/style-clock.css`.
- Resume: replace `pdfs/TylerMarino_Resume.pdf` with a new file using the same name to update links.
- Images/videos: place in `Photos/` and reference using relative paths like `Photos/MyImage.jpg`.

### Spots Map (Public)
- `Spots.html` loads `spots.json` and renders markers with Leaflet.
- Each spot supports fields such as `title`, `lat`, `lng`, optional `description`, optional `link`, and optional `media` entries (`image` or `video`).
- Keep `spots.json` valid JSON. If the map fails to load markers, check the browser console for errors.

### Clock
- `index.html` uses `javascript/index-clock.js` and `css/style-clock.css` for clock logic and visuals.
- `javascript/index-clock.js` now exposes reusable clock initialization so the Technical Works page can run a smaller mirrored clock.
- Ensure script and stylesheet references remain correct when renaming/moving files.

### Technical Orbit Showcase
- `TechnicalProjects.html` now supports two active visualization modes: Flat Orbit and 3D Orbit.
- Project content comes from `orbit/data/projects.json` (now including WaveTracking OPAL).
- Active renderer files:
	- `orbit/flat/flat.js` + `orbit/flat/flat.css`
	- `orbit/graph/graph.js` + `orbit/graph/graph.css`
- The 3D mode projects sites onto three equal tilted ellipses. Every project completes a two-minute cycle, scales from 0.7× to 3× to communicate depth, and moves faster in the foreground than in the background.
- Inactive prototypes kept for future workshop:
	- `orbit/pseudo-3d/pseudo-3d.js` + `orbit/pseudo-3d/pseudo-3d.css`
	- `orbit/true-3d/true-3d.js` + `orbit/true-3d/true-3d.css`
- Shared runtime pieces:
	- `orbit/shared/modal.js` + `orbit/shared/modal.css`
	- `orbit/shared/renderer-utils.js`
	- `orbit/orbit.css` for page-level orbit layout and controls
- Flat Orbit speeds are synchronized to clock-like motion:
	- Inner orbit: one revolution every 60 seconds
	- Middle orbit: one revolution every 60 minutes
	- Outer orbit: one revolution every 12 hours
- Preview behavior in modals is configured per project (`preview.type` in JSON). Some external pages may block embedding; image fallback remains available.
- The implementation contract for the 3D renderer is documented in `docs/3d-orbit-technical-specification.md`.
- Full implementation and maintenance notes live in `orbit/docs/planetary-projects-display.md`.
- Neo4j-style graph-inspired brainstorm notes live in `orbit/docs/graph-visualization-brainstorm.md`.

### Styling & Conventions
- Prefer relative links between pages (e.g., `About.html`, `Spots.html`).
- Keep image/video filenames and extensions case-accurate; hosting can be case-sensitive.
- Avoid heavy libraries; the site is designed to be lightweight.

### Accessibility & SEO Basics
- Provide `alt` text for images.
- Use semantic HTML (`<header>`, `<main>`, `<nav>`, `<footer>`) where possible.
- Add descriptive `<title>` and `<meta name="description">` in each page’s `<head>`.

### Troubleshooting
- JSON/Fetch issues: serve via HTTP (see Local Development) and check console errors.
- Broken media: confirm files exist in `Photos/` and paths are correct.
- 404s on GitHub Pages: ensure file names and links match exactly (including case).
- Orbit page not loading: check browser console for module path errors and ensure `orbit/data/projects.json` is valid JSON.

### License
See `LICENSE` for terms.
