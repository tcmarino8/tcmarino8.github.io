# Planetary Project Display Plan

## Goal
Build a technical-project showcase where project images behave like planets orbiting a smaller live analog clock at center, with three switchable visualization modes.

## Scope
- Keep `TechnicalProjects.html` URL and top navigation behavior.
- Use only the 8 active technical projects currently displayed.
- Current active mode: Flat orbit.
- Pseudo-3D and True 3D are retained as inactive prototypes for workshop.
- Keep project details and links available through a popup modal.
- Keep a reduced-motion friendly and keyboard-accessible fallback list.

## Directory Structure

```text
orbit/
├── data/projects.json
├── docs/planetary-projects-display.md
├── shared/modal.css
├── shared/modal.js
├── shared/renderer-utils.js
├── flat/flat.css
├── flat/flat.js
├── pseudo-3d/pseudo-3d.css
├── pseudo-3d/pseudo-3d.js
├── true-3d/true-3d.css
├── true-3d/true-3d.js
├── orbit.css
└── orbit.js
```

## Orbit Timing Rules
- Inner orbit: follows second-hand rate, 1 revolution every 60s.
- Middle orbit: follows minute-hand rate, 1 revolution every 60min.
- Outer orbit: follows hour-hand rate, 1 revolution every 12h.
- Planet spacing is even inside each orbit (3, 3, and 2 planets).

## Data Model
Each project in `orbit/data/projects.json` stores:
- `id`, `title`, `shortDescription`
- `image`, `imageAlt`
- `orbit` (1, 2, or 3)
- `preview` (`iframe` or `image`)
- `links` (primary and optional secondary links)
- optional details such as Q&A sections

## Shared Runtime Behavior
`orbit/orbit.js` is the orchestrator:
- Loads project JSON.
- Initializes the shared modal.
- Initializes the mini analog clock.
- Mounts exactly one renderer mode at a time.
- Uses one animation loop and sends orbit angles to active mode.
- Supports pause/resume and reduced-motion behavior.

## Mode Definitions
### Flat
- Circular tracks in a 2D layout.
- Constant size planet cards.
- Active mode in production now.

### Pseudo-3D
- Elliptical tracks with depth illusion via scale/opacity/layer.
- Inactive prototype for future workshop.

### True 3D
- CSS perspective with tilted orbital planes.
- Counter-rotation keeps cards readable.
- Inactive prototype for future workshop.

## Next Direction
For a non-3D perspective approach inspired by your Question Hour graph visualizations, see `orbit/docs/graph-visualization-brainstorm.md`.

## Popup Behavior
Clicking or keyboard-selecting a planet opens a compact modal containing:
- live preview iframe when configured and likely embeddable,
- otherwise project image,
- description text,
- primary and secondary links,
- optional collapsed extra details (e.g., Soil Moisture Q&A).

## Accessibility
- Planet controls are buttons with clear labels.
- Mode controls are an ARIA radio group.
- Escape closes modal and focus returns to trigger.
- Reduced-motion users get static default view with manual play option.
- Compact project list mirrors all modal actions.

## Integration with Existing Clock
- Reuse the current clock markup style.
- Refactor `javascript/index-clock.js` to support instance-based clocks.
- Keep index clock unchanged while adding a smaller clock instance on technical page.

## Testing Checklist
- Verify all 8 projects and links load correctly.
- Verify orbit rates and mode switching preserve phase.
- Verify modal open/close via mouse, touch, keyboard.
- Verify reduced-motion behavior and pause/resume.
- Verify layout at mobile and desktop sizes.
- Verify local server and GitHub Pages compatibility.

## Maintenance
- Add or edit projects by updating `orbit/data/projects.json`.
- Move projects between orbits by changing `orbit` values.
- Add future visualizations by creating a new mode folder with matching renderer API.
