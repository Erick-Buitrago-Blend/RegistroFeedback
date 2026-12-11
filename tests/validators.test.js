import test from 'node:test';
import assert from 'node:assert/strict';
import { validateFeedback, validateRegistration } from '../lib/validators.js';

test('validateRegistration accepts attendeeName only and sets defaults', () => {
  const result = validateRegistration({ attendeeName: '  Carla Ruiz  ' });

  assert.equal(result.isValid, true);
  assert.equal(result.entry.entryType, 'registration');
  assert.equal(result.entry.attendeeName, 'Carla Ruiz');
  assert.equal(result.entry.attendeeEmail, '');
  assert.equal(result.entry.attendeeRole, '');
  assert.equal(result.entry.rating, '');
  assert.equal(result.entry.comment, '');
  assert.equal(result.entry.nextWorkshopTopic, '');
  assert.ok(Date.parse(result.entry.createdAt));
});

test('validateRegistration accepts valid attendeeEmail and allowed attendeeRole values', () => {
  for (const role of ['Asistente', 'Ponente']) {
    const result = validateRegistration({
      attendeeName: 'Jorge Silva',
      attendeeEmail: 'jorge@taller.org',
      attendeeRole: role
    });

    assert.equal(result.isValid, true);
    assert.equal(result.entry.attendeeEmail, 'jorge@taller.org');
    assert.equal(result.entry.attendeeRole, role);
  }
});

test('validateRegistration rejects empty or oversized attendeeName', () => {
  const emptyResult = validateRegistration({ attendeeName: '   ' });
  assert.equal(emptyResult.isValid, false);
  assert.ok(emptyResult.fieldErrors.attendeeName);

  const longResult = validateRegistration({ attendeeName: 'a'.repeat(121) });
  assert.equal(longResult.isValid, false);
  assert.ok(longResult.fieldErrors.attendeeName);
});

test('validateRegistration rejects malformed or oversized attendeeEmail', () => {
  const badFormat = validateRegistration({
    attendeeName: 'Sofía',
    attendeeEmail: 'correo-invalido'
  });
  assert.equal(badFormat.isValid, false);
  assert.ok(badFormat.fieldErrors.attendeeEmail);

  const tooLong = validateRegistration({
    attendeeName: 'Sofía',
    attendeeEmail: `${'a'.repeat(245)}@example.com`
  });
  assert.equal(tooLong.isValid, false);
  assert.ok(tooLong.fieldErrors.attendeeEmail);
});

test('validateRegistration rejects attendeeRole outside closed list Asistente | Ponente', () => {
  const result = validateRegistration({
    attendeeName: 'Sofía',
    attendeeRole: 'Organizador'
  });

  assert.equal(result.isValid, false);
  assert.ok(result.fieldErrors.attendeeRole);
});

test('validateFeedback accepts integer rating 1..5 without comment and strips identity fields', () => {
  const result = validateFeedback({
    rating: 5,
    attendeeName: 'Secreto',
    attendeeEmail: 'secreto@example.com',
    attendeeRole: 'Ponente'
  });

  assert.equal(result.isValid, true);
  assert.equal(result.entry.entryType, 'feedback');
  assert.equal(result.entry.rating, 5);
  assert.equal(result.entry.comment, '');
  assert.equal(result.entry.nextWorkshopTopic, '');
  assert.equal(result.entry.attendeeName, '');
  assert.equal(result.entry.attendeeEmail, '');
  assert.equal(result.entry.attendeeRole, '');
  assert.ok(Date.parse(result.entry.createdAt));
});

test('validateFeedback accepts numeric string integer rating, comment <= 500, and nextWorkshopTopic <= 200', () => {
  const result = validateFeedback({
    rating: '3',
    comment: `  ${'x'.repeat(500)}  `,
    nextWorkshopTopic: `  ${'y'.repeat(200)}  `
  });

  assert.equal(result.isValid, true);
  assert.equal(result.entry.rating, 3);
  assert.equal(result.entry.comment.length, 500);
  assert.equal(result.entry.nextWorkshopTopic.length, 200);
});

test('validateFeedback rejects invalid rating, oversized comment, and invalid or oversized nextWorkshopTopic', () => {
  for (const badRating of [undefined, null, '', 0, 6, -1, 4.5, 'abc']) {
    const result = validateFeedback({ rating: badRating });
    assert.equal(result.isValid, false);
    assert.ok(result.fieldErrors.rating);
  }

  const longCommentResult = validateFeedback({
    rating: 4,
    comment: 'c'.repeat(501)
  });
  assert.equal(longCommentResult.isValid, false);
  assert.ok(longCommentResult.fieldErrors.comment);

  const longTopicResult = validateFeedback({
    rating: 4,
    nextWorkshopTopic: 't'.repeat(201)
  });
  assert.equal(longTopicResult.isValid, false);
  assert.ok(longTopicResult.fieldErrors.nextWorkshopTopic);

  const nonStringTopicResult = validateFeedback({
    rating: 4,
    nextWorkshopTopic: 12345
  });
  assert.equal(nonStringTopicResult.isValid, false);
  assert.ok(nonStringTopicResult.fieldErrors.nextWorkshopTopic);
});
