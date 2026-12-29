import { createFlatRenderer } from './flat/flat.js';
import { createOrbitModal } from './shared/modal.js';
import { projectLookup } from './shared/renderer-utils.js';
import { createAnalogClock } from '../javascript/index-clock.js';

const state = {
  paused: false,
  interactionPause: false,
  projects: [],
  renderer: null,
  rafId: null,
  modal: null,
  projectMap: null
};

function readAngles(now) {
  const seconds = now.getSeconds() + (now.getMilliseconds() / 1000);
  const minutes = now.getMinutes() + (seconds / 60);
  const hours = (now.getHours() % 12) + (minutes / 60);

  return {
    1: (seconds / 60) * 360,
    2: (minutes / 60) * 360,
    3: (hours / 12) * 360
  };
};

function mountRenderer(sceneElement) {
  if (state.renderer) {
    state.renderer.destroy();
    state.renderer = null;
  }

  sceneElement.classList.remove('orbit-mode-pseudo-3d', 'orbit-mode-true-3d');
  sceneElement.classList.add('orbit-mode-flat');

  state.renderer = createFlatRenderer(sceneElement, state.projects, (projectId, triggerElement) => {
    state.modal.openModal(projectId, triggerElement);
  });
}

function animate(sceneElement, statusElement) {
  const isPaused = state.paused || state.interactionPause;

  if (state.renderer && !isPaused) {
    const angles = readAngles(new Date());
    state.renderer.render(angles);
    statusElement.textContent = 'Flat mode. Animation running.';
  } else if (state.renderer) {
    const angles = readAngles(new Date());
    state.renderer.render(angles);
    statusElement.textContent = state.interactionPause
      ? 'Flat mode. Motion paused for selection.'
      : 'Flat mode. Animation paused.';
  }

  state.rafId = requestAnimationFrame(() => animate(sceneElement, statusElement));
}

function wirePauseButton(pauseButton) {
  function updateButton() {
    pauseButton.textContent = state.paused ? 'Resume Orbit Motion' : 'Pause Orbit Motion';
    pauseButton.setAttribute('aria-pressed', String(state.paused));
  }

  pauseButton.addEventListener('click', () => {
    state.paused = !state.paused;
    updateButton();
  });

  updateButton();
}

function wirePlanetKeyboard(sceneElement) {
  sceneElement.addEventListener('pointerenter', (event) => {
    if (event.target.closest('.orbit-planet')) {
      state.interactionPause = true;
    }
  }, true);

  sceneElement.addEventListener('pointerleave', (event) => {
    if (event.target.closest('.orbit-planet')) {
      state.interactionPause = false;
    }
  }, true);

  sceneElement.addEventListener('focusin', (event) => {
    if (event.target.closest('.orbit-planet')) {
      state.interactionPause = true;
    }
  });

  sceneElement.addEventListener('focusout', (event) => {
    if (event.target.closest('.orbit-planet')) {
      state.interactionPause = false;
    }
  });

  sceneElement.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') {
      return;
    }

    const planets = Array.from(sceneElement.querySelectorAll('.orbit-planet'));
    if (!planets.length) {
      return;
    }

    const activeElement = document.activeElement;
    const currentIndex = planets.indexOf(activeElement);
    if (currentIndex === -1) {
      return;
    }

    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    const nextIndex = (currentIndex + direction + planets.length) % planets.length;
    planets[nextIndex].focus();
  });
}

function wireProjectList(listElement) {
  const list = document.createElement('ul');

  state.projects.forEach((project) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = project.title;
    button.addEventListener('click', () => state.modal.openModal(project.id, button));
    item.appendChild(button);
    list.appendChild(item);
  });

  listElement.appendChild(list);
}

function wireFlipButton() {
  const flipButton = document.getElementById('flipBtn');
  if (!flipButton) {
    return;
  }

  flipButton.addEventListener('click', () => {
    document.body.classList.toggle('flipped');
  });
}

async function loadProjects() {
  const response = await fetch('orbit/data/projects.json');
  if (!response.ok) {
    throw new Error('Unable to load project data');
  }

  const projects = await response.json();
  if (!Array.isArray(projects) || projects.length !== 8) {
    throw new Error('Project dataset must contain 8 items');
  }

  return projects;
}

async function initOrbit() {
  const sceneElement = document.getElementById('orbitScene');
  const statusElement = document.getElementById('orbitStatus');
  const pauseButton = document.getElementById('orbitPauseBtn');
  const listElement = document.getElementById('orbitProjectList');
  const modalElement = document.getElementById('orbitModal');

  try {
    state.projects = await loadProjects();
    state.projectMap = projectLookup(state.projects);

    state.modal = createOrbitModal(modalElement, state.projectMap);

    createAnalogClock(document.querySelector('#orbitCenterClock'));

    wireFlipButton();
    wirePauseButton(pauseButton);
    wirePlanetKeyboard(sceneElement);
    wireProjectList(listElement);

    mountRenderer(sceneElement);
    animate(sceneElement, statusElement);
  } catch (error) {
    statusElement.textContent = `Orbit load error: ${error.message}`;
  }

  document.addEventListener('visibilitychange', () => {
    if (!state.renderer || document.hidden) {
      return;
    }

    const angles = readAngles(new Date());
    state.renderer.render(angles);
  });
}

window.addEventListener('beforeunload', () => {
  if (state.rafId) {
    cancelAnimationFrame(state.rafId);
  }
  if (state.renderer) {
    state.renderer.destroy();
  }
});

initOrbit();
