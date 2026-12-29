# Graph Visualization Brainstorm (Neo4j-Inspired)

## Why this direction
The flat orbital view is reliable, but your feedback is right: pseudo/true 3D depth cues do not translate well on a 2D screen. A graph-style scene (like your Question Hour app) can preserve motion, interaction, and structure without relying on 3D perspective illusions.

## Core concept
Use a force-directed constellation layout with:
- one **center node** (clock/project hub),
- 8 **project nodes** (current technical projects),
- optional **category/tag nodes** (research, app, visualization, climate, etc.) as intermediate anchors.

This makes relationships visible and interactive:
- project-to-project similarity links,
- project-to-category links,
- dynamic layout that settles and breathes slightly.

## Proposed interaction model
- Hover node: highlight connected links + neighbors.
- Click project node: open existing modal (same data + links + preview fallback).
- Drag node: pin temporarily and let force simulation settle.
- Background click: clear selection.
- Keyboard: arrow to cycle nodes, Enter to open modal.

## Visual language to mimic from your Question Hour style
- soft glowing links,
- node sizing by project importance or recency,
- link thickness by relationship strength,
- active node halo,
- subtle motion (not constant rotation),
- stable readable labels near nodes.

## Data model extension (backward-compatible)
Keep `orbit/data/projects.json` and optionally add:
- `tags: ["climate", "network", "rshiny"]`
- `connections: [{ "to": "other-project-id", "weight": 0.6 }]`

This allows:
- default fallback graph generation from shared tags,
- curated manual relationships where needed.

## Technical approach options
1. **Vanilla Canvas force simulation** (custom physics)
   - Lightweight, full control, no dependency.
   - More implementation effort.

2. **D3 force layout** (recommended for speed)
   - Mature force engine, strong graph tooling.
   - Adds one library dependency.

For your current static site style, Option 1 keeps the project dependency-free. Option 2 gives faster high-quality iteration.

## Suggested phased rollout
1. Keep Flat Orbit live (already done).
2. Add **Graph (Beta)** mode in parallel using same modal/data source.
3. A/B compare with your orbit mode for readability/usability.
4. If graph wins, make it default and keep orbit as alternate.

## Success criteria
- Every project remains easy to click while moving.
- Relationship meaning is visually clear in under 5 seconds.
- No depth confusion from faux 3D.
- Smooth performance on laptop/mobile browsers.
- Maintains accessibility and reduced-motion behavior.
