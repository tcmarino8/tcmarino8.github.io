import { buildOrbitMeta, createPlanetButton, groupByOrbit, layoutAngles } from '../shared/renderer-utils.js';

function depthFromAngle(angleDegrees) {
  const radians = (angleDegrees * Math.PI) / 180;
  const depth = (Math.sin(radians) + 1) / 2;
  return {
    scale: 0.76 + (depth * 0.34),
    opacity: 0.56 + (depth * 0.44),
    zIndex: String(20 + Math.round(depth * 30))
  };
}

export function createPseudo3DRenderer(sceneElement, projects, onSelectProject) {
  const groups = groupByOrbit(projects);
  const rings = [];
  const planets = [];

  [1, 2, 3].forEach((orbitNumber) => {
    const ring = document.createElement('div');
    ring.className = 'orbit-ring';
    ring.dataset.orbit = String(orbitNumber);
    sceneElement.appendChild(ring);
    rings.push(ring);

    const orbitProjects = groups[orbitNumber];
    orbitProjects.forEach((project) => {
      const button = createPlanetButton(project, onSelectProject);
      button.dataset.orbit = String(orbitNumber);
      sceneElement.appendChild(button);
      planets.push({ button, project, orbitNumber });
    });
  });

  function render(angles) {
    const meta = buildOrbitMeta(sceneElement);

    rings.forEach((ring, index) => {
      const radius = meta.radii[index];
      const width = radius * 2;
      const height = radius * 1.08;
      ring.style.width = `${width}px`;
      ring.style.height = `${height}px`;
      ring.style.left = `${meta.centerX - (width / 2)}px`;
      ring.style.top = `${meta.centerY - (height / 2)}px`;
    });

    [1, 2, 3].forEach((orbitNumber) => {
      const orbitPlanets = planets.filter((item) => item.orbitNumber === orbitNumber);
      const orbitAngles = layoutAngles(orbitPlanets.length, angles[orbitNumber]);
      const radiusX = meta.radii[orbitNumber - 1];
      const radiusY = radiusX * 0.54;

      orbitPlanets.forEach((item, index) => {
        const angleDegrees = orbitAngles[index];
        const angle = angleDegrees * (Math.PI / 180);
        const x = meta.centerX + Math.cos(angle) * radiusX;
        const y = meta.centerY + Math.sin(angle) * radiusY;
        const depth = depthFromAngle(angleDegrees);

        item.button.style.left = `${x}px`;
        item.button.style.top = `${y}px`;
        item.button.style.opacity = String(depth.opacity);
        item.button.style.transform = `translate(-50%, -50%) scale(${depth.scale})`;
        item.button.style.zIndex = depth.zIndex;
      });
    });
  }

  function destroy() {
    planets.forEach((item) => item.button.remove());
    rings.forEach((ring) => ring.remove());
  }

  return { render, destroy };
}
