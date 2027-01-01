import { buildOrbitMeta, createPlanetButton, groupByOrbit, layoutAngles, normalizeAngle } from '../shared/renderer-utils.js';

const PLANE_ROTATIONS = {
  1: 0,
  2: 120,
  3: 240
};

const PLANE_PHASES = {
  1: 0,
  2: 40,
  3: 80
};

const DEPTH_SPEED_WEIGHT = 0.6;

function rotatePoint(x, y, rotationDegrees) {
  const radians = rotationDegrees * (Math.PI / 180);
  const cosine = Math.cos(radians);
  const sine = Math.sin(radians);

  return {
    x: (x * cosine) - (y * sine),
    y: (x * sine) + (y * cosine)
  };
}

function depthWarpedAngle(angleDegrees, bottomAngleDegrees) {
  const radians = angleDegrees * (Math.PI / 180);
  const bottomRadians = bottomAngleDegrees * (Math.PI / 180);
  const offsetRadians = radians - bottomRadians;
  const warpedRadians = bottomRadians + offsetRadians + (DEPTH_SPEED_WEIGHT * Math.sin(offsetRadians));
  return normalizeAngle(warpedRadians * (180 / Math.PI));
}

export function createGraphRenderer(sceneElement, projects, onSelectProject) {
  const groupedProjects = groupByOrbit(projects);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('graph-orbits-layer');
  sceneElement.appendChild(svg);

  const planes = [1, 2, 3].map((orbitNumber) => {
    const ellipse = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    ellipse.classList.add('graph-orbit');
    ellipse.dataset.orbit = String(orbitNumber);
    svg.appendChild(ellipse);

    return { orbitNumber, ellipse };
  });

  const nodes = [1, 2, 3].flatMap((orbitNumber) => (
    groupedProjects[orbitNumber].map((project) => {
      const button = createPlanetButton(project, onSelectProject);
      button.classList.add('graph-node');
      button.dataset.orbit = String(orbitNumber);
      sceneElement.appendChild(button);

      return {
        project,
        orbitNumber,
        button
      };
    })
  ));

  function render(angles) {
    const meta = buildOrbitMeta(sceneElement);
    const orbitRadius = meta.minSide * 0.43;
    const depthRadius = meta.minSide * 0.18;

    svg.setAttribute('viewBox', `0 0 ${meta.width} ${meta.height}`);
    svg.setAttribute('width', String(meta.width));
    svg.setAttribute('height', String(meta.height));

    planes.forEach(({ orbitNumber, ellipse }) => {
      ellipse.setAttribute('cx', String(meta.centerX));
      ellipse.setAttribute('cy', String(meta.centerY));
      ellipse.setAttribute('rx', String(orbitRadius));
      ellipse.setAttribute('ry', String(depthRadius));
      ellipse.setAttribute(
        'transform',
        `rotate(${PLANE_ROTATIONS[orbitNumber]} ${meta.centerX} ${meta.centerY})`
      );
    });

    [1, 2, 3].forEach((orbitNumber) => {
      const orbitNodes = nodes.filter((node) => node.orbitNumber === orbitNumber);
      const nodeAngles = layoutAngles(orbitNodes.length, normalizeAngle(angles.atomic + PLANE_PHASES[orbitNumber]));
      const rotationRadians = PLANE_ROTATIONS[orbitNumber] * (Math.PI / 180);
      const verticalExtent = Math.hypot(
        orbitRadius * Math.sin(rotationRadians),
        depthRadius * Math.cos(rotationRadians)
      );
      const bottomAngle = Math.atan2(
        depthRadius * Math.cos(rotationRadians),
        orbitRadius * Math.sin(rotationRadians)
      ) * (180 / Math.PI);

      orbitNodes.forEach((node, nodeIndex) => {
        const angleDegrees = depthWarpedAngle(nodeAngles[nodeIndex], bottomAngle);
        const angleRadians = angleDegrees * (Math.PI / 180);
        const localPoint = {
          x: Math.cos(angleRadians) * orbitRadius,
          y: Math.sin(angleRadians) * depthRadius
        };
        const rotatedPoint = rotatePoint(localPoint.x, localPoint.y, PLANE_ROTATIONS[orbitNumber]);
        const depth = (rotatedPoint.y / verticalExtent + 1) / 2;
        const scale = 0.7 + (depth * 2.3);

        node.button.style.left = `${meta.centerX + rotatedPoint.x}px`;
        node.button.style.top = `${meta.centerY + rotatedPoint.y}px`;
        node.button.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        node.button.style.zIndex = String(20 + Math.round(depth * 100));
      });
    });
  }

  function destroy() {
    nodes.forEach((node) => node.button.remove());
    svg.remove();
  }

  return { render, destroy };
}
