# Plan: Three-Mode Orbital Project Showcase

## TL;DR

Replace the long visible project body in `TechnicalProjects.html` with an interactive orbital showcase using the eight currently active technical-project images. A smaller, live instance of the index clock sits at the center. Three switchable, independently housed renderers—flat circular, pseudo-3D, and CSS true-3D—share one project dataset, modal, controls, timing source, and accessibility behavior. The inner, middle, and outer orbits complete one revolution per minute, hour, and 12 hours respectively. Add a detailed Markdown guide at `orbit/docs/planetary-projects-display.md` before implementation so the architecture and maintenance steps are preserved.

## Confirmed decisions

- Use only the eight active projects from `TechnicalProjects.html`; keep Recipes De Remi excluded/commented out.
- Replace the existing orbit-page project sections rather than adding a separate page. Retain the page URL, fixed Home navigation, intro, and flip/theme behavior.
- Provide all three visualization modes with a visible toggle: Flat, Pseudo-3D, and True 3D. Default to Pseudo-3D because it best matches the requested sphere-like appearance with low complexity.
- Use a root-level `orbit/` directory. Each renderer has its own subdirectory containing its own JavaScript and CSS. Shared code and data live outside those mode directories.
- Use vanilla JavaScript and CSS 3D transforms for True 3D; do not add WebGL, Three.js, a package manager, or a build step.
- Selecting a planet opens a compact modal containing a live preview when that destination is known to permit framing, otherwise its existing image, followed by the existing short description and project links.
- Preserve secondary links. Preserve the Soil Moisture Q&A in a collapsed details region within its modal rather than dropping it or making every modal large.
- Distribute projects 1–3 on the inner orbit, 4–6 on the middle orbit, and 7–8 on the outer orbit. Evenly phase planets within each ring. Store each project's orbit assignment in data so this can be changed without editing renderer code.
- Respect reduced motion, provide Pause/Resume and a compact project-list alternative, and keep all projects operable by keyboard and touch.

## Target architecture

```text
orbit/
├── docs/
│   └── planetary-projects-display.md
├── data/
│   └── projects.json
├── shared/
│   ├── modal.css
│   ├── modal.js
│   └── renderer-utils.js
├── flat/
│   ├── flat.css
│   └── flat.js
├── pseudo-3d/
│   ├── pseudo-3d.css
│   └── pseudo-3d.js
├── true-3d/
│   ├── true-3d.css
│   └── true-3d.js
├── orbit.css
└── orbit.js
```

- `orbit/data/projects.json` is the single content source: stable ID, title, short description, optional long/Q&A content, image path, useful alt text, primary URL, secondary link labels/URLs, orbit number, and preview mode/URL.
- `orbit/orbit.js` is the sole orchestrator: fetch/validate data, initialize controls and modal, create the smaller clock, load/mount the selected renderer, own the single animation loop, switch modes, pause on visibility changes, and clean up renderer instances.
- Every mode module exposes the same renderer lifecycle: mount/build, render from supplied clock angles, resize, and destroy. Only the active renderer owns scene-specific DOM and geometry; none owns an independent timer.
- All mode styles are namespaced by both page and mode so they cannot restyle another mode or the index page. Shared `orbit.css` owns the scene, controls, central-clock placement, loading/error states, responsive sizing, and project-list fallback.
- `orbit/shared/renderer-utils.js` contains only genuinely shared geometry/DOM helpers. Mode-specific math remains in the corresponding mode folder.
- `orbit/shared/modal.js` uses a native `dialog` where supported, with a labelled title, description, close button, focus containment/return, Escape/backdrop close, and iframe cleanup on close.
- The central clock remains outside mode-specific orbit DOM so switching modes does not reset or duplicate it.

## Implementation steps

### Phase 1 — Document and preserve project content

1. Create `orbit/docs/planetary-projects-display.md` first. Include the confirmed behavior, directory tree, data schema, timing equations, renderer lifecycle, preview limitations/security, accessibility controls, responsive strategy, setup/deployment instructions, maintenance guide, and troubleshooting. Explain how to add a project, move it to another orbit, choose a preview mode, and add a future renderer.
2. Migrate all eight active project records from `TechnicalProjects.html` into `orbit/data/projects.json` without changing their destinations:
   - OECD: primary `https://smart-cities-discussion-oecd.vercel.app/`, image `Photos/oecd.png`.
   - Machine Learning and Marker Tracking: primary `pdfs/TylerMarino_CJCMSPresentation.pdf`, secondary GitHub source, image `Photos/Presentation-CJCMS.jpg`.
   - Chicago AQI: primary `https://chicagoopendata.vercel.app/workspace`, image `Photos/Chicago-Air.jpg`.
   - Question Hour: primary `https://question-hour.vercel.app/`, image `Photos/QuestionHour.png`.
   - Variable Interactions/Mismatches: primary `https://baydelta.shinyapps.io/Variable_Interactions_Mismatches/`, image `Photos/rshinyApp-MRFC.png`.
   - Fish/Zooplankton Risk Explorer: primary `https://baydelta.shinyapps.io/Fish-Zooplankton-Risk-Explorer/`, image `Photos/RshinyApp-FMRC.png`.
   - Bay Delta Network Analysis: preserve the image anchor's primary GitHub URL `https://github.com/tcmarino8/DeltaNetworks`, secondary Google Sites URL, image `Photos/DeltaNetworkProject.png`.
   - Soil Moisture Analysis: primary `https://github.com/tcmarino8/EcologyTSA/tree/main`, both presentation/paper PDF links, image `Photos/SoilMoistureFigures.png`, and collapsed Q&A content.
3. Validate JSON and verify every case-sensitive image/PDF path. Use meaningful project-name alt text rather than propagating generic or misspelled alt values.

### Phase 2 — Make the existing clock reusable without regression

4. Refactor `javascript/index-clock.js` into an instance-scoped module exporting pure time-angle calculation plus an initializer accepting a clock root element. Query `.second-hand`, `.min-hand`, and `.hour-hand` only inside that root. Auto-initialize the index clock only when the index clock exists; update `index.html` to load the script as a module.
5. Preserve the existing visual/calculation behavior exactly, including fractional seconds, minute/hour interpolation, the existing 100 ms index update cadence, and the current offsets: second hand +90 degrees, minute hand +270 degrees, hour hand +270 degrees. Do not copy the different legacy offsets from `javascript/Clock.js`.
6. Extend `css/style-clock.css` so common face/hand visuals can be scoped to both index and technical pages while index dimensions remain unchanged. Use clock sizing custom properties or a scaled wrapper for the technical instance so all face, border, center-circle, and hand proportions shrink together. Target approximately 12 rem desktop and 8 rem mobile, then tune against the scene.
7. Add the same clock markup to `TechnicalProjects.html`, link `css/style-clock.css`, and initialize the mini clock through the shared module. Orbit Pause/Resume must not stop the real-time clock.

### Phase 3 — Build the shared orbital page and controls

8. Replace the eight long visible project sections in `TechnicalProjects.html` with a semantic orbit showcase region: instructions, three-mode toggle, Pause/Resume, orbit viewport, central clock, status/loading/error messaging, modal, and compact project-list disclosure. Retain the current header/Home link, intro, title/metadata pattern, and flip behavior. Remove only obsolete technical project-gallery CSS after the new layout works.
9. Implement shared project data loading and validation in `orbit/orbit.js`. If data or a mode fails, show a readable error and retain a functional project list/external links rather than a blank page. Include a no-JavaScript fallback message/list.
10. Implement one `requestAnimationFrame` scheduler based on `Date`, not accumulated frame deltas. Supply smooth angles using local time:
    - seconds include milliseconds: full orbit every 60 seconds;
    - minutes include seconds: full orbit every 60 minutes;
    - hours modulo 12 include minutes/seconds: full orbit every 12 hours.
    Add each planet's even phase offset after calculating its orbit's base angle. Pause freezes decorative planets; Resume and tab visibility restoration recalculate from current time, so no drift accumulates. Mode switches preserve phase and selection.
11. Use only transforms/opacity in per-frame rendering, cache DOM references, and calculate responsive radii from the scene via `ResizeObserver`. Suspend animation while the page is hidden and avoid duplicate loops after repeated mode switches.
12. Add explicit controls with labels and state (`aria-pressed` or a labelled radio group), keyboard-operable planet buttons, arrow-key navigation, visible focus, and a concise accessible name per project. Default to a static scene under `prefers-reduced-motion: reduce`; Play is an explicit opt-in. Provide the same modal activation from the compact project list.

### Phase 4 — Implement the three independent renderers

13. **Flat:** `orbit/flat/flat.js` computes upright `translate(x, y)` positions on three circular paths. `flat.css` draws three circular guides and responsive planet thumbnails. No scale/opacity depth simulation.
14. **Pseudo-3D:** `orbit/pseudo-3d/pseudo-3d.js` projects tilted elliptical paths into 2D. Derive depth from orbital position and apply scale, opacity, shadow, and front/back `z-index`; keep thumbnails upright. `pseudo-3d.css` owns ellipse guides and depth presentation. This is the default mode.
15. **True 3D:** `orbit/true-3d/true-3d.js` builds three differently tilted ring planes using real CSS 3D coordinates. `true-3d.css` owns `perspective`, `transform-style: preserve-3d`, ring rotations, and back/front presentation. Counter-rotate planet content so labels/images remain readable, and avoid overflow/opacity/filter on ancestors that would accidentally flatten the 3D scene.
16. Verify all renderers consume exactly the same time angles and project records. Only geometry and presentation may differ. Destroy mode-specific DOM/listeners on switches, restore focus sensibly, and keep the central clock/modal running.

### Phase 5 — Implement safe project modals and previews

17. Build the shared responsive modal with project title, preview area, short description below it, primary/secondary links, and optional collapsed Q&A. On small screens use nearly full width with bounded height and scrolling. Close removes the live preview `src` and returns focus to the initiating planet/list item.
18. Test each external destination for framing in a browser and record a per-project `preview` setting in the data. Enable iframes only for known embeddable pages; default PDFs, GitHub, and blocked sites to the existing image. Use a titled, lazy-loaded, restricted-sandbox iframe and always retain an obvious Open Project link.
19. Do not depend on cross-origin iframe `onload` or DOM inspection to infer blocking: framing errors can still fire load and cross-origin content is unreadable. Provide an always-available image/manual fallback for previews that later change their framing policy. External links use `target="_blank"` with `rel="noopener noreferrer"`.
20. Ensure the global decorative link-arrow styling does not add misleading icons to planet buttons or modal controls; preserve it for actual project links where appropriate.

### Phase 6 — Documentation, cleanup, and verification

21. Finish `orbit/docs/planetary-projects-display.md` with the final implementation details and a visual/data-flow explanation. Update `README.md`: root `orbit/` structure, three modes, reusable clock module, JSON editing, HTTP requirement for modules/fetch/iframes, accessibility controls, live-preview limitations, testing, and GitHub Pages deployment. Keep the lightweight/no-build convention explicit.
22. Remove migrated visible project markup and obsolete `.project-image` usage only after all descriptions/links are represented in data and the fallback works. Leave unrelated pages, the Photos library, `javascript/Clock.js`, and Recipes De Remi untouched.
23. Run the verification matrix below and record any destination-specific preview decisions in the guide.

## Relevant existing files

- `TechnicalProjects.html` — replace visible project body; preserve navigation, intro, flip control, and all eight projects' content in data/modals.
- `index.html` — retain clock markup and load the refactored clock module correctly.
- `javascript/index-clock.js` — extract reusable pure calculations and root-scoped initialization while preserving exact offsets/cadence.
- `javascript/Clock.js` — legacy alternative; do not use as timing reference or modify.
- `css/style-clock.css` — share visual rules with a smaller technical-page clock without changing index computed appearance.
- `css/style.css` — retain technical header/theme conventions, remove obsolete gallery rules only after replacement, and prevent global link decoration from affecting controls.
- `README.md` — add operation, maintenance, accessibility, preview, testing, and deployment documentation.
- `Photos/` and `pdfs/` — reuse existing assets; no bulk renaming or relocation.

## Verification

### Automated/static checks

1. Run `python -m json.tool orbit/data/projects.json` from the repository root; confirm eight unique IDs, valid URLs/paths, orbit values 1–3, and known preview modes.
2. Serve the actual workspace root with `python -m http.server 5500` and open `http://localhost:5500/TechnicalProjects.html`; confirm no module, fetch, asset, or CSS errors in the browser console.
3. Add a lightweight browser test for the pure time helper, or run equivalent console assertions, at local midnight, 30 seconds, one minute, one hour, and 12 hours: second period = 60 seconds, minute period = 3600 seconds, hour period = 43200 seconds, and index offsets remain +90/+270/+270 degrees.
4. Exercise at least 30 rapid mode switches and confirm only one animation loop/renderer remains, with no detached planet duplicates or increasing listener behavior.

### Manual browser matrix

5. Compare index and mini clocks side by side through a minute boundary; all hands must mirror, the mini clock stays centered/alive in every mode, and the index clock retains its original size/appearance.
6. Confirm exactly eight planets, distributed 3/3/2, with correct images/titles and even spacing. Inner moves fastest, middle at 1/60 of inner angular speed, outer at 1/12 of middle angular speed. All three modes use identical orbital phase after switching.
7. Flat must remain circular/2D; Pseudo-3D must show elliptical depth through scale/layering; True 3D must show actual perspective/tilted planes and readable counter-rotated thumbnails.
8. Open every planet by pointer and keyboard. Verify correct description, primary and secondary links, Soil Moisture Q&A disclosure, image fallback, and each allowlisted live preview. Close via button, Escape, and backdrop; focus must return and iframe media/scripts must stop.
9. Verify Tab/Shift+Tab, arrow navigation, Enter/Space activation, visible focus, mode toggle, Pause/Resume, project-list operation, and accessible labels using a screen reader smoke test.
10. Emulate `prefers-reduced-motion: reduce`: no automatic decorative motion, static planets remain selectable, and explicit Play works. Pause must freeze planets but not the central clock; Resume must re-sync to current time.
11. Test 320 px, 768 px, and wide desktop layouts in current Chrome/Edge, Firefox, and Safari where available. Check fixed-header clearance, planet/clock overlap, touch targets, modal scrolling, flipped theme contrast, and no horizontal overflow.
12. Hide the tab for at least one minute and return: no fast-forward animation loop or drift; positions recalculate from current time. Resize repeatedly and switch modes while paused and while a modal is open.
13. Disable JavaScript and simulate failed/missing JSON: page must expose useful fallback project links/error messaging rather than a blank viewport.
14. Deploy to GitHub Pages and repeat asset, ES-module, JSON, modal-preview, and external-link smoke tests on the case-sensitive hosted site.

## Scope boundaries

- Included: eight active technical projects, three switchable modes, central mirrored clock, modal previews/details, accessibility/responsive controls, planning/maintenance guide, README update, and browser verification.
- Excluded: a separate new HTML page, Recipes De Remi, Creative Works/About/Photos images, WebGL/Three.js, a backend or build system, modifications to external sites' framing policies, and unrelated legacy clock cleanup.

## Important limitations

- A universally reliable automatic cross-origin iframe-block detector is not possible in normal browser JavaScript. Preview availability must be tested and configured per project, with a permanent image/Open Project fallback.
- The one-minute inner orbit is intentionally fast because it is an explicit requirement. Reduced-motion defaults, Pause, upright thumbnails, and the project list keep the content usable without changing that rate.
