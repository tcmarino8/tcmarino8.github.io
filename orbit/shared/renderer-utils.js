export function groupByOrbit(projects) {
  const groups = {
    1: projects.filter((project) => project.orbit === 1),
    2: projects.filter((project) => project.orbit === 2),
    3: projects.filter((project) => project.orbit === 3)
  };

  return groups;
}

export function createPlanetButton(project, onSelect) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'orbit-planet';
  button.dataset.projectId = project.id;
  button.setAttribute('aria-label', `Open project: ${project.title}`);

  const image = document.createElement('img');
  image.src = project.image;
  image.alt = project.imageAlt || project.title;
  image.loading = 'lazy';

  button.appendChild(image);

  button.addEventListener('click', () => onSelect(project.id, button));
  button.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(project.id, button);
    }
  });

  return button;
}

export function buildOrbitMeta(sceneElement) {
  const width = sceneElement.clientWidth;
  const height = sceneElement.clientHeight;
  const minSide = Math.min(width, height);

  const centerX = width / 2;
  const centerY = height / 2;

  const radii = [
    minSide * 0.21,
    minSide * 0.32,
    minSide * 0.43
  ];

  return { centerX, centerY, radii, width, height, minSide };
}

export function projectLookup(projects) {
  const map = new Map();
  projects.forEach((project) => map.set(project.id, project));
  return map;
}

export function normalizeAngle(degrees) {
  const value = degrees % 360;
  return value < 0 ? value + 360 : value;
}

export function layoutAngles(count, baseDegrees) {
  const step = 360 / Math.max(count, 1);
  return Array.from({ length: count }, (_, index) => normalizeAngle(baseDegrees + (index * step)));
}
