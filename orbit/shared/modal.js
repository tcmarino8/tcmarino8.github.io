function buildPreview(project) {
  const preview = document.createElement('div');
  preview.className = 'orbit-preview';

  if (project.preview?.type === 'iframe' && project.preview.url) {
    const iframe = document.createElement('iframe');
    iframe.src = project.preview.url;
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer';
    iframe.sandbox = 'allow-scripts allow-same-origin allow-popups allow-forms';
    iframe.title = `${project.title} live preview`;
    preview.appendChild(iframe);
    return preview;
  }

  const image = document.createElement('img');
  image.src = project.image;
  image.alt = project.imageAlt || project.title;
  preview.appendChild(image);
  return preview;
}

function buildLinks(project) {
  const linksContainer = document.createElement('div');
  linksContainer.className = 'orbit-modal-links';

  project.links.forEach((link) => {
    const anchor = document.createElement('a');
    anchor.href = link.url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.textContent = link.label;
    linksContainer.appendChild(anchor);
  });

  return linksContainer;
}

function buildExtraDetails(project) {
  if (!project.details?.qaItems?.length) {
    return null;
  }

  const details = document.createElement('details');
  details.className = 'orbit-modal-qa';

  const summary = document.createElement('summary');
  summary.textContent = project.details.qaTitle || 'Additional details';
  details.appendChild(summary);

  project.details.qaItems.forEach((item) => {
    const question = document.createElement('strong');
    question.textContent = item.question;
    const answer = document.createElement('p');
    answer.textContent = item.answer;
    details.appendChild(question);
    details.appendChild(answer);
  });

  return details;
}

function trapTab(dialog, event) {
  if (event.key !== 'Tab') {
    return;
  }

  const focusable = dialog.querySelectorAll('button, a[href], summary, [tabindex]:not([tabindex="-1"])');
  if (!focusable.length) {
    return;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

export function createOrbitModal(dialogElement, projectMap) {
  let lastTrigger = null;

  function closeModal() {
    const iframe = dialogElement.querySelector('iframe');
    if (iframe) {
      iframe.src = 'about:blank';
    }
    dialogElement.close();
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  function openModal(projectId, triggerElement) {
    const project = projectMap.get(projectId);
    if (!project) {
      return;
    }

    lastTrigger = triggerElement || null;

    dialogElement.innerHTML = '';

    const content = document.createElement('div');
    content.className = 'orbit-modal-content';

    const header = document.createElement('div');
    header.className = 'orbit-modal-header';

    const title = document.createElement('h2');
    title.className = 'orbit-modal-title';
    title.id = 'orbit-modal-title';
    title.textContent = project.title;

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'orbit-close';
    closeButton.textContent = 'Close';
    closeButton.addEventListener('click', closeModal);

    header.appendChild(title);
    header.appendChild(closeButton);
    content.appendChild(header);

    content.appendChild(buildPreview(project));

    const description = document.createElement('p');
    description.textContent = project.shortDescription;
    content.appendChild(description);

    content.appendChild(buildLinks(project));

    const extraDetails = buildExtraDetails(project);
    if (extraDetails) {
      content.appendChild(extraDetails);
    }

    dialogElement.appendChild(content);
    dialogElement.setAttribute('aria-labelledby', 'orbit-modal-title');

    if (!dialogElement.open) {
      dialogElement.showModal();
    }

    closeButton.focus();
  }

  dialogElement.addEventListener('click', (event) => {
    const rect = dialogElement.getBoundingClientRect();
    const inside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;

    if (!inside) {
      closeModal();
    }
  });

  dialogElement.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeModal();
  });

  dialogElement.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeModal();
      return;
    }

    trapTab(dialogElement, event);
  });

  return {
    openModal,
    closeModal
  };
}
