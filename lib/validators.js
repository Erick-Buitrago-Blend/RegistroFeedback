const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const allowedAttendeeRoles = ['Asistente', 'Ponente'];

function normalizeOptionalString(value) {
  if (value === null || value === undefined) {
    return '';
  }
  return typeof value === 'string' ? value.trim() : null;
}

function validateOptionalText(rawValue, maxLength, typeError, lengthError) {
  const normalized = normalizeOptionalString(rawValue);
  if (normalized === null) {
    return { value: '', error: typeError };
  }
  if (normalized.length > maxLength) {
    return { value: normalized, error: lengthError };
  }
  return { value: normalized, error: null };
}

/**
 * Validate and normalize an AttendeeRegistration payload per data-model.md.
 * @param {unknown} rawPayload
 */
export function validateRegistration(rawPayload) {
  const payload = rawPayload && typeof rawPayload === 'object' ? rawPayload : {};
  const fieldErrors = {};

  const attendeeName =
    typeof payload.attendeeName === 'string' ? payload.attendeeName.trim() : '';
  if (attendeeName.length === 0) {
    fieldErrors.attendeeName = 'El nombre es obligatorio.';
  } else if (attendeeName.length > 120) {
    fieldErrors.attendeeName = 'El nombre no puede superar los 120 caracteres.';
  }

  const attendeeEmail = normalizeOptionalString(payload.attendeeEmail);
  if (attendeeEmail === null) {
    fieldErrors.attendeeEmail = 'El correo electrónico debe ser texto.';
  } else if (attendeeEmail.length > 0) {
    if (attendeeEmail.length > 254 || !emailPattern.test(attendeeEmail)) {
      fieldErrors.attendeeEmail = 'El correo electrónico no tiene un formato válido.';
    }
  }

  const attendeeRole = normalizeOptionalString(payload.attendeeRole);
  if (attendeeRole === null) {
    fieldErrors.attendeeRole = 'El rol debe ser Asistente o Ponente.';
  } else if (attendeeRole.length > 0 && !allowedAttendeeRoles.includes(attendeeRole)) {
    fieldErrors.attendeeRole = 'El rol debe ser Asistente o Ponente.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { isValid: false, fieldErrors };
  }

  return {
    isValid: true,
    entry: {
      createdAt: new Date().toISOString(),
      entryType: 'registration',
      attendeeName,
      attendeeEmail,
      attendeeRole,
      rating: '',
      comment: '',
      nextWorkshopTopic: ''
    }
  };
}

function parseStrictRating(rawRating) {
  if (typeof rawRating === 'number') {
    return Number.isInteger(rawRating) ? rawRating : NaN;
  }
  if (typeof rawRating === 'string') {
    const trimmed = rawRating.trim();
    if (!/^\d+$/.test(trimmed)) {
      return NaN;
    }
    return Number(trimmed);
  }
  return NaN;
}

/**
 * Validate and normalize an anonymous WorkshopFeedback payload per data-model.md.
 * @param {unknown} rawPayload
 */
export function validateFeedback(rawPayload) {
  const payload = rawPayload && typeof rawPayload === 'object' ? rawPayload : {};
  const fieldErrors = {};

  const rating = parseStrictRating(payload.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    fieldErrors.rating = 'La calificación debe ser un número entero entre 1 y 5.';
  }

  const commentResult = validateOptionalText(
    payload.comment,
    500,
    'El comentario debe ser texto.',
    'El comentario no puede superar los 500 caracteres.'
  );
  if (commentResult.error) {
    fieldErrors.comment = commentResult.error;
  }

  const nextWorkshopTopicResult = validateOptionalText(
    payload.nextWorkshopTopic,
    200,
    'El tema sugerido debe ser texto.',
    'El tema sugerido no puede superar los 200 caracteres.'
  );
  if (nextWorkshopTopicResult.error) {
    fieldErrors.nextWorkshopTopic = nextWorkshopTopicResult.error;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { isValid: false, fieldErrors };
  }

  return {
    isValid: true,
    entry: {
      createdAt: new Date().toISOString(),
      entryType: 'feedback',
      attendeeName: '',
      attendeeEmail: '',
      attendeeRole: '',
      rating,
      comment: commentResult.value,
      nextWorkshopTopic: nextWorkshopTopicResult.value
    }
  };
}
