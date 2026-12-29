import { buildOrbitMeta, createPlanetButton, groupByOrbit, layoutAngles } from '../shared/renderer-utils.js';

export function createFlatRenderer(sceneElement, projects, onSelectProject) {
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
      const diameter = radius * 2;
      ring.style.width = `${diameter}px`;
      ring.style.height = `${diameter}px`;
      ring.style.left = `${meta.centerX - radius}px`;
      ring.style.top = `${meta.centerY - radius}px`;
    });

    [1, 2, 3].forEach((orbitNumber) => {
      const orbitPlanets = planets.filter((item) => item.orbitNumber === orbitNumber);
      const orbitAngles = layoutAngles(orbitPlanets.length, angles[orbitNumber]);
      const radius = meta.radii[orbitNumber - 1];

      orbitPlanets.forEach((item, index) => {
        const angle = orbitAngles[index] * (Math.PI / 180);
        const x = meta.centerX + Math.cos(angle) * radius;
        const y = meta.centerY + Math.sin(angle) * radius;

        item.button.style.left = `${x}px`;
        item.button.style.top = `${y}px`;
        item.button.style.zIndex = '10';
      });
    });
  }

  function destroy() {
    planets.forEach((item) => item.button.remove());
    rings.forEach((ring) => ring.remove());
  }

  return { render, destroy };
}
