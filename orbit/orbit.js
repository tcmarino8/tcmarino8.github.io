import { createFlatRenderer } from './flat/flat.js';
import { createGraphRenderer } from './graph/graph.js';
import { createOrbitModal } from './shared/modal.js';
import { projectLookup } from './shared/renderer-utils.js';
import { createAnalogClock } from '../javascript/index-clock.js';

const MODE_FACTORIES = {
  flat: createFlatRenderer,
  graph: createGraphRenderer
};

const state = {
  mode: 'flat',
  paused: false,
  interactionPause: false,
  projects: [],
  renderer: null,
  lastAngles: null,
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
    3: (hours / 12) * 360,
    atomic: ((now.getTime() % 120000) / 120000) * 360
  };
};

function setModeButtons(activeMode) {
  document.querySelectorAll('[data-orbit-mode]').forEach((button) => {
    const selected = button.dataset.orbitMode === activeMode;
    button.setAttribute('aria-checked', String(selected));
  });
}

function mountRenderer(sceneElement) {
  if (state.renderer) {
    state.renderer.destroy();
    state.renderer = null;
  }

  const rendererFactory = MODE_FACTORIES[state.mode] || createFlatRenderer;
  sceneElement.classList.remove('orbit-mode-flat', 'orbit-mode-graph', 'orbit-mode-pseudo-3d', 'orbit-mode-true-3d');
  sceneElement.classList.add(`orbit-mode-${state.mode}`);

  state.renderer = rendererFactory(sceneElement, state.projects, (projectId, triggerElement) => {
    state.modal.openModal(projectId, triggerElement);
  });
  state.lastAngles = null;
}

function animate(sceneElement, statusElement) {
  const isPaused = state.paused || state.interactionPause;

  if (state.renderer && (!isPaused || !state.lastAngles)) {
    state.lastAngles = readAngles(new Date());
    state.renderer.render(state.lastAngles);
  }

  if (state.renderer && !isPaused) {
    statusElement.textContent = `${state.mode === 'graph' ? '3D Orbit' : 'Flat'} mode. Animation running.`;
  } else if (state.renderer) {
    statusElement.textContent = state.interactionPause
      ? `${state.mode === 'graph' ? '3D Orbit' : 'Flat'} mode. Motion paused for selection.`
      : `${state.mode === 'graph' ? '3D Orbit' : 'Flat'} mode. Animation paused.`;
  }

  state.rafId = requestAnimationFrame(() => animate(sceneElement, statusElement));
}

function wireModeControls(sceneElement) {
  const buttons = Array.from(document.querySelectorAll('[data-orbit-mode]'));
  if (!buttons.length) {
    return;
  }

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      state.mode = button.dataset.orbitMode;
      setModeButtons(state.mode);
      mountRenderer(sceneElement);
    });

    button.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') {
        return;
      }

      event.preventDefault();
      const currentIndex = buttons.indexOf(button);
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      const nextIndex = (currentIndex + direction + buttons.length) % buttons.length;
      const nextButton = buttons[nextIndex];

      state.mode = nextButton.dataset.orbitMode;
      setModeButtons(state.mode);
      mountRenderer(sceneElement);
      nextButton.focus();
    });
  });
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
  const response = await fetch('orbit/data/projects.json?v=20261229-wave1');
  if (!response.ok) {
    throw new Error('Unable to load project data');
  }

  const projects = await response.json();
  if (!Array.isArray(projects) || projects.length < 1) {
    throw new Error('Project dataset must contain at least one item');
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
    wireModeControls(sceneElement);
    wirePlanetKeyboard(sceneElement);
    wireProjectList(listElement);
    setModeButtons(state.mode);

    mountRenderer(sceneElement);
    animate(sceneElement, statusElement);
  } catch (error) {
    statusElement.textContent = `Orbit load error: ${error.message}`;
  }

  document.addEventListener('visibilitychange', () => {
    if (!state.renderer || document.hidden) {
      return;
    }

    if (!state.paused && !state.interactionPause) {
      state.lastAngles = readAngles(new Date());
      state.renderer.render(state.lastAngles);
    }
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
