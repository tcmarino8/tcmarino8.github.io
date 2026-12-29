import { buildOrbitMeta, createPlanetButton, groupByOrbit, layoutAngles } from '../shared/renderer-utils.js';

function depthFromAngle(angleDegrees) {
  const radians = (angleDegrees * Math.PI) / 180;
  return (Math.sin(radians) + 1) / 2;
}

export function createTrue3DRenderer(sceneElement, projects, onSelectProject) {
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
        const angleDegrees = orbitAngles[index];
        const angle = angleDegrees * (Math.PI / 180);
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        const depth = depthFromAngle(angleDegrees);
        const z = (depth - 0.5) * 120;
        const scale = 0.72 + (depth * 0.42);

        item.button.style.left = `${meta.centerX + x}px`;
        item.button.style.top = `${meta.centerY + y}px`;
        item.button.style.transform = `translate(-50%, -50%) translateZ(${z}px) scale(${scale})`;
        item.button.style.opacity = String(0.58 + (depth * 0.42));
        item.button.style.zIndex = String(30 + Math.round(depth * 40));
      });
    });
  }

  function destroy() {
    planets.forEach((item) => item.button.remove());
    rings.forEach((ring) => ring.remove());
  }

  return { render, destroy };
}
