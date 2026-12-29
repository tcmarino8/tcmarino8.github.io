import { buildOrbitMeta, createPlanetButton, groupByOrbit } from '../shared/renderer-utils.js';

function computeTriangleVertices(centerX, centerY, radius, rotationDegrees) {
  return [0, 1, 2].map((vertexIndex) => {
    const angleDegrees = (rotationDegrees - 90) + (vertexIndex * 120);
    const radians = angleDegrees * (Math.PI / 180);
    return {
      x: centerX + (Math.cos(radians) * radius),
      y: centerY + (Math.sin(radians) * radius)
    };
  });
}

function slotForNode(orbitNodeCount, nodeIndex) {
  if (orbitNodeCount === 1) {
    return 0;
  }

  if (orbitNodeCount === 2) {
    return [0, 2][nodeIndex % 2];
  }

  return nodeIndex % 3;
}

export function createGraphRenderer(sceneElement, projects, onSelectProject) {
  const groupedProjects = groupByOrbit(projects);
  const allNodes = [...groupedProjects[1], ...groupedProjects[2], ...groupedProjects[3]];

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('graph-links-layer');
  sceneElement.appendChild(svg);

  const triangleEdges = [];
  const centerSpokes = new Map();

  [1, 2, 3].forEach((orbitNumber) => {
    for (let edgeIndex = 0; edgeIndex < 3; edgeIndex += 1) {
      const edge = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      edge.classList.add('graph-link', 'graph-link-triangle');
      edge.dataset.orbit = String(orbitNumber);
      svg.appendChild(edge);
      triangleEdges.push({ orbitNumber, edgeIndex, edge });
    }
  });

  allNodes.forEach((project) => {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.classList.add('graph-link', 'graph-link-center');
    svg.appendChild(line);
    centerSpokes.set(project.id, line);
  });

  const nodes = allNodes.map((project) => {
    const button = createPlanetButton(project, onSelectProject);
    button.classList.add('graph-node');
    button.dataset.orbit = String(project.orbit);
    sceneElement.appendChild(button);

    return {
      id: project.id,
      orbit: project.orbit,
      button,
      x: 0,
      y: 0
    };
  });

  function render(angles) {
    const meta = buildOrbitMeta(sceneElement);

    svg.setAttribute('viewBox', `0 0 ${meta.width} ${meta.height}`);
    svg.setAttribute('width', String(meta.width));
    svg.setAttribute('height', String(meta.height));

    const verticesByOrbit = new Map();

    [1, 2, 3].forEach((orbitNumber) => {
      const radius = meta.radii[orbitNumber - 1] + (orbitNumber * 6);
      const rotation = angles[orbitNumber] * 0.45;
      const vertices = computeTriangleVertices(meta.centerX, meta.centerY, radius, rotation);
      verticesByOrbit.set(orbitNumber, vertices);
    });

    triangleEdges.forEach((entry) => {
      const vertices = verticesByOrbit.get(entry.orbitNumber);
      if (!vertices) {
        return;
      }

      const from = vertices[entry.edgeIndex];
      const to = vertices[(entry.edgeIndex + 1) % 3];
      entry.edge.setAttribute('x1', String(from.x));
      entry.edge.setAttribute('y1', String(from.y));
      entry.edge.setAttribute('x2', String(to.x));
      entry.edge.setAttribute('y2', String(to.y));
    });

    [1, 2, 3].forEach((orbitNumber) => {
      const orbitNodes = nodes.filter((node) => node.orbit === orbitNumber);
      const vertices = verticesByOrbit.get(orbitNumber) || [];

      orbitNodes.forEach((node, nodeIndex) => {
        const slot = slotForNode(orbitNodes.length, nodeIndex);
        const vertex = vertices[slot];
        if (!vertex) {
          return;
        }

        node.x = vertex.x;
        node.y = vertex.y;

        node.button.style.left = `${node.x}px`;
        node.button.style.top = `${node.y}px`;
        node.button.style.zIndex = '12';
        node.button.dataset.triangleSlot = String(slot);

        const spoke = centerSpokes.get(node.id);
        if (spoke) {
          spoke.setAttribute('x1', String(meta.centerX));
          spoke.setAttribute('y1', String(meta.centerY));
          spoke.setAttribute('x2', String(node.x));
          spoke.setAttribute('y2', String(node.y));
        }
      });
    });
  }

  function destroy() {
    nodes.forEach((node) => node.button.remove());
    svg.remove();
  }

  return { render, destroy };
}
