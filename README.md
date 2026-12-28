## PersonalWebsite

A static personal website with multiple pages (About, Creative Works, Technical Projects, a Spots map, and more), styled with simple CSS and hosted on GitHub Pages. No runtime backend is required.

### Project Structure
- `index.html` — Home page
- `About.html` — About me
- `CreativeWorks.html` — Creative works / portfolio
- `TechnicalProjects.html` — Technical projects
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
- Ensure script and stylesheet references remain correct when renaming/moving files.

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

### License
See `LICENSE` for terms.


