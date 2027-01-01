# Technical Specification: Atomic 3D Project Orbit

## 1. Purpose and Scope

The Technical Works project display will retain its existing Flat Orbit mode and
replace the current Graph (Beta) visualization with an atom-inspired 3D Orbit
mode. The original flat renderer, its circular rings, clock-based speeds, project
data, modal behavior, keyboard navigation, pause control, and project-list
fallback remain unchanged.

The 3D Orbit is a visual projection, not a WebGL scene. It uses standard SVG and
positioned HTML controls so it remains lightweight, accessible, and compatible
with the existing website. The third dimension is communicated through three
effects:

1. Equal-size elliptical paths are tilted into three intersecting planes.
2. Project images grow as they move toward the viewer and shrink as they move
   away.
3. Depth order changes so nearer images visually sit in front of farther images.

All project content and selection behavior continue to come from
`orbit/data/projects.json`; no new project fields are required.

## 2. Experience Requirements

### 2.1 Modes

| Mode | Geometry | Motion | Status |
| --- | --- | --- | --- |
| Flat Orbit | Three concentric circles | Existing clock-derived rates | Preserved |
| 3D Orbit | Three equal tilted ellipses | Every project completes one cycle in 120 seconds | Replaces Graph (Beta) |

The UI label for the second mode changes from **Graph (Beta)** to **3D Orbit**.
The internal mode key may remain `graph` to avoid unnecessary persistence or
data changes.

### 2.2 Shared Orbit Geometry

All three 3D paths use the same semimajor radius, semiminor radius, center, and
line treatment. The semimajor radius is `43%` of the shorter scene dimension.
The semiminor radius is `18%` of that dimension. These values make the projected
orbits larger than the largest existing flat orbit while retaining room inside
the viewport for enlarged project images.

Each ellipse is rotated around the common center:

| Project data orbit | Plane rotation |
| --- | ---: |
| 1 | 0 degrees |
| 2 | 120 degrees |
| 3 | 240 degrees |

The result resembles an atomic model: the three planes cross at the empty
center, and no object or clock is placed there. Although rotations 60 degrees
and 240 degrees describe the same visible ellipse axis, the latter keeps the
near-side depth direction opposite; this spreads the three maximum-size points
across the scene instead of clustering them in one half.

### 2.3 Timing and Phase

Every 3D Orbit project uses one angular clock:

```text
angle = (elapsed milliseconds modulo 120000) / 120000 × 360
```

The renderer applies an even base-phase interval to projects on each path. It
then adds a path-level phase offset of 0, 40, or 80 degrees. This prevents
similarly positioned sites on intersecting paths from aligning at every frame
and reduces repeated overlap. The base phases remain evenly distributed.

To keep enlarged foreground projects from clustering, their visible angular
speed is faster near the viewer and slower in the smaller background region.
The phase warp is:

```text
warpedAngle = bottomAngle + offset + 0.6 × sin(offset)
offset      = angle - bottomAngle
```

Angles in that equation are radians. The mapping remains monotonic, so a project
never reverses direction. Its derivative is `1 + 0.6 × cos(offset)`, making the
lowest foreground point 1.6 times average angular speed and the highest
background point 0.4 times average angular speed. Because the warp repeats after
360 degrees, every project still completes exactly one 120-second cycle.

The Flat Orbit renderer continues to use the existing second-, minute-, and
hour-hand-derived angles. A switch between modes destroys the prior renderer
before mounting the selected renderer.

## 3. Depth Projection

For screen-space vertical position `y`, vertical orbit extent `v`, and
normalized depth `d`, the project scale is:

```text
d     = (y / v + 1) / 2
scale = 0.7 + (2.3 × d)
```

This produces a continuous size range from `0.7×` to `3×` the existing base
project-image size. Maximum size occurs at the lowest visible point of each rotated orbit.
Minimum size occurs at the matching top point. Positioning, not animated
layout, provides the sense of depth.

The same normalized depth value controls `z-index`. A nearer image is rendered
above a farther image. The renderer clamps scale precision and z-index to stable
integer values to avoid unnecessary style churn.

## 4. Visual Rendering

The 3D renderer creates one SVG layer containing three `ellipse` elements and
one HTML button per project. Orbit guides are non-interactive and use a subtle
orange stroke. The prior triangle connectors and center spokes are removed
because they conflict with the atomic-orbit concept and imply a center object.

Project buttons retain:

- their circular clipped image treatment;
- project title as an accessible label;
- click, Enter, and Space activation;
- pointer and keyboard selection;
- modal opening behavior;
- visible focus treatment.

The depth transform must include horizontal and vertical centering so the
button's point remains centered on its orbital coordinate. Focus and hover do
not change orbital scale. Responsive base sizing remains defined by the
existing `.orbit-planet` rule; the 3× ceiling is relative to that size at the
current viewport.

## 5. Accessibility and Interaction

The orbit controls remain a two-option radio group. Left and right arrows move
between modes, and the 3D option exposes `aria-checked` through the existing
control code. Project images continue to be real buttons with existing modal
activation and keyboard arrow navigation.

Animation status text reports **3D Orbit mode**. The keyboard-friendly project
list remains available beneath the visualization as a complete non-orbital
fallback. Reduced visual motion is outside the current scope; the existing pause
button remains the user-controlled stop mechanism.

## 6. Technical Integration

### 6.1 Files

- `TechnicalProjects.html`: update the visible mode label and descriptive
  copy, plus the script cache version.
- `orbit/orbit.js`: keep the renderer factory map and update mode-aware labels;
  provide a shared 120-second phase alongside the existing clock values.
- `orbit/graph/graph.js`: replace graph triangles and spokes with equal
  elliptical planes, per-project depth projection, phase staggering, and depth
  ordering.
- `orbit/graph/graph.css`: style the SVG orbit paths and depth-scaled project
  buttons.

No new dependency, build process, data migration, or server endpoint is needed.

### 6.2 Renderer Contract

`createGraphRenderer(sceneElement, projects, onSelectProject)` retains the
existing `render(angles)` and `destroy()` interface. `destroy()` removes all
nodes and the SVG layer so mode switching does not accumulate elements or event
listeners. `render()` remains safe to call every animation frame and recalculates
dimensions so resizing is reflected immediately.

### 6.3 Validation

Acceptance checks are:

1. Flat Orbit looks and moves as before.
2. 3D Orbit shows exactly three equal tilted ellipses.
3. All nine projects complete a 360-degree motion in 120 seconds.
4. Every plane's path size is identical.
5. Image scale continuously varies between 0.7× and 3×.
6. Nearer images have higher stacking order than farther images.
7. Switching modes and repeatedly pausing/resuming leaves one active renderer.
8. Project clicks, keyboard controls, responsive sizing, and modal opening remain
   functional.
9. No console errors occur during initial load or mode switching.
