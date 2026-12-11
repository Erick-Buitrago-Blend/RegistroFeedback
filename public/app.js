const allowedRoles = new Set(['Asistente', 'Ponente']);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setStatusMessage(element, type, text) {
  if (!element) {
    return;
  }
  element.classList.remove('isSuccess', 'isError');
  if (!text) {
    element.textContent = '';
    return;
  }
  element.textContent = text;
  element.classList.add(type === 'success' ? 'isSuccess' : 'isError');
}

function clearFieldErrors(errorElements) {
  for (const element of Object.values(errorElements)) {
    if (element) {
      element.textContent = '';
    }
  }
}

function applyFieldErrors(errorElements, fieldErrors = {}) {
  for (const [fieldName, message] of Object.entries(fieldErrors)) {
    if (errorElements[fieldName]) {
      errorElements[fieldName].textContent = message;
    }
  }
}

function setupRegistrationForm() {
  const registrationForm = document.getElementById('registrationForm');
  if (!registrationForm) {
    return;
  }

  const submitButton = document.getElementById('registrationSubmitButton');
  const statusElement = document.getElementById('registrationStatus');
  const errorElements = {
    attendeeName: document.getElementById('attendeeNameError'),
    attendeeEmail: document.getElementById('attendeeEmailError'),
    attendeeRole: document.getElementById('attendeeRoleError')
  };

  registrationForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFieldErrors(errorElements);
    setStatusMessage(statusElement, '', '');

    const formData = new FormData(registrationForm);
    const attendeeName = String(formData.get('attendeeName') || '').trim();
    const attendeeEmail = String(formData.get('attendeeEmail') || '').trim();
    const attendeeRole = String(formData.get('attendeeRole') || '').trim();

    const localErrors = {};
    if (attendeeName.length === 0) {
      localErrors.attendeeName = 'El nombre es obligatorio.';
    } else if (attendeeName.length > 120) {
      localErrors.attendeeName = 'El nombre no puede superar los 120 caracteres.';
    }

    if (attendeeEmail.length > 0 && (attendeeEmail.length > 254 || !emailPattern.test(attendeeEmail))) {
      localErrors.attendeeEmail = 'El correo electrónico no tiene un formato válido.';
    }

    if (attendeeRole.length > 0 && !allowedRoles.has(attendeeRole)) {
      localErrors.attendeeRole = 'El rol debe ser Asistente o Ponente.';
    }

    if (Object.keys(localErrors).length > 0) {
      applyFieldErrors(errorElements, localErrors);
      setStatusMessage(statusElement, 'error', 'Revisa los campos marcados antes de enviar.');
      return;
    }

    submitButton.disabled = true;
    try {
      const response = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ attendeeName, attendeeEmail, attendeeRole })
      });
      const payload = await response.json();

      if (!response.ok) {
        applyFieldErrors(errorElements, payload.fieldErrors);
        setStatusMessage(
          statusElement,
          'error',
          payload.message || 'No se pudo completar el registro.'
        );
        return;
      }

      registrationForm.reset();
      setStatusMessage(statusElement, 'success', payload.message || 'Registro guardado correctamente.');
    } catch {
      setStatusMessage(statusElement, 'error', 'Error de conexión al enviar el registro.');
    } finally {
      submitButton.disabled = false;
    }
  });
}

setupRegistrationForm();

function setupCharCounter(inputElement, counterElement, maxLength) {
  function updateCounter() {
    if (inputElement && counterElement) {
      counterElement.textContent = `${inputElement.value.length} / ${maxLength}`;
    }
  }

  if (inputElement) {
    inputElement.addEventListener('input', updateCounter);
  }

  return updateCounter;
}

function setupFeedbackForm() {
  const feedbackForm = document.getElementById('feedbackForm');
  if (!feedbackForm) {
    return;
  }

  const submitButton = document.getElementById('feedbackSubmitButton');
  const statusElement = document.getElementById('feedbackStatus');
  const updateCommentCounter = setupCharCounter(
    document.getElementById('comment'),
    document.getElementById('commentCounter'),
    500
  );
  const updateNextTopicCounter = setupCharCounter(
    document.getElementById('nextWorkshopTopic'),
    document.getElementById('nextWorkshopTopicCounter'),
    200
  );
  const errorElements = {
    rating: document.getElementById('ratingError'),
    comment: document.getElementById('commentError'),
    nextWorkshopTopic: document.getElementById('nextWorkshopTopicError')
  };

  feedbackForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFieldErrors(errorElements);
    setStatusMessage(statusElement, '', '');

    const formData = new FormData(feedbackForm);
    const rawRating = formData.get('rating');
    const rating = rawRating === null ? NaN : Number(rawRating);
    const comment = String(formData.get('comment') || '').trim();
    const nextWorkshopTopic = String(formData.get('nextWorkshopTopic') || '').trim();

    const localErrors = {};
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      localErrors.rating = 'La calificación debe ser un número entero entre 1 y 5.';
    }
    if (comment.length > 500) {
      localErrors.comment = 'El comentario no puede superar los 500 caracteres.';
    }
    if (nextWorkshopTopic.length > 200) {
      localErrors.nextWorkshopTopic = 'El tema sugerido no puede superar los 200 caracteres.';
    }

    if (Object.keys(localErrors).length > 0) {
      applyFieldErrors(errorElements, localErrors);
      setStatusMessage(statusElement, 'error', 'Revisa los campos marcados antes de enviar.');
      return;
    }

    submitButton.disabled = true;
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, comment, nextWorkshopTopic })
      });
      const payload = await response.json();

      if (!response.ok) {
        applyFieldErrors(errorElements, payload.fieldErrors);
        setStatusMessage(
          statusElement,
          'error',
          payload.message || 'No se pudo guardar el feedback.'
        );
        return;
      }

      feedbackForm.reset();
      updateCommentCounter();
      updateNextTopicCounter();
      setStatusMessage(
        statusElement,
        'success',
        payload.message || 'Feedback anónimo guardado correctamente.'
      );
    } catch {
      setStatusMessage(statusElement, 'error', 'Error de conexión al enviar el feedback.');
    } finally {
      submitButton.disabled = false;
    }
  });
}

setupFeedbackForm();

function setupSectionTabs() {
  const tabButtons = Array.from(document.querySelectorAll('.tabButton'));
  const registrationSection = document.getElementById('registrationSection');
  const feedbackSection = document.getElementById('feedbackSection');
  if (tabButtons.length === 0 || !registrationSection || !feedbackSection) {
    return;
  }

  for (const button of tabButtons) {
    button.addEventListener('click', () => {
      const target = button.dataset.target;
      for (const candidate of tabButtons) {
        const isSelected = candidate === button;
        candidate.classList.toggle('isActive', isSelected);
        candidate.setAttribute('aria-pressed', String(isSelected));
      }

      if (target === 'registrationSection') {
        registrationSection.classList.remove('isHidden');
        feedbackSection.classList.add('isHidden');
      } else if (target === 'feedbackSection') {
        registrationSection.classList.add('isHidden');
        feedbackSection.classList.remove('isHidden');
      } else {
        registrationSection.classList.remove('isHidden');
        feedbackSection.classList.remove('isHidden');
      }
    });
  }
}

setupSectionTabs();
