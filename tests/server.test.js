import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../server.js';

async function startTestServer() {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'registro-feedback-http-'));
  const dataFilePath = path.join(tempDir, 'workshopEntries.csv');
  const app = createApp({ dataFilePath });
  const server = await new Promise((resolve) => {
    const instance = app.listen(0, '127.0.0.1', () => resolve(instance));
  });
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  return {
    baseUrl,
    dataFilePath,
    close: () => new Promise((resolve) => server.close(resolve))
  };
}

test('POST /api/registrations persists valid rows append-only and returns 201 camelCase payload', async (t) => {
  const ctx = await startTestServer();
  t.after(ctx.close);

  const firstResponse = await fetch(`${ctx.baseUrl}/api/registrations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ attendeeName: 'Elena Torres' })
  });
  assert.equal(firstResponse.status, 201);
  const firstBody = await firstResponse.json();
  assert.equal(firstBody.status, 'created');
  assert.equal(firstBody.entryType, 'registration');
  assert.ok(firstBody.createdAt);

  const secondResponse = await fetch(`${ctx.baseUrl}/api/registrations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      attendeeName: 'Diego Mora',
      attendeeEmail: 'diego@example.com',
      attendeeRole: 'Ponente'
    })
  });
  assert.equal(secondResponse.status, 201);

  const csvContent = await fs.readFile(ctx.dataFilePath, 'utf8');
  const lines = csvContent.trimEnd().split('\n');
  assert.equal(lines.length, 3);
  assert.match(lines[1], /,registration,Elena Torres,,,,,$/);
  assert.match(lines[2], /,registration,Diego Mora,diego@example.com,Ponente,,,$/);
});

test('POST /api/registrations returns 400 with camelCase fieldErrors on invalid input', async (t) => {
  const ctx = await startTestServer();
  t.after(ctx.close);

  const response = await fetch(`${ctx.baseUrl}/api/registrations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      attendeeName: ' ',
      attendeeEmail: 'invalido',
      attendeeRole: 'Administrador'
    })
  });

  assert.equal(response.status, 400);
  const body = await response.json();
  assert.equal(body.status, 'error');
  assert.ok(body.fieldErrors.attendeeName);
  assert.ok(body.fieldErrors.attendeeEmail);
  assert.ok(body.fieldErrors.attendeeRole);
});

test('POST /api/feedback saves anonymous row without attendee identity fields and returns 201', async (t) => {
  const ctx = await startTestServer();
  t.after(ctx.close);

  const response = await fetch(`${ctx.baseUrl}/api/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      rating: 4,
      comment: 'Muy buen ritmo y ejemplos claros.',
      nextWorkshopTopic: 'Testing automatizado con Node.js',
      attendeeName: 'No debe guardarse',
      attendeeEmail: 'no@example.com',
      attendeeRole: 'Asistente'
    })
  });

  assert.equal(response.status, 201);
  const body = await response.json();
  assert.equal(body.status, 'created');
  assert.equal(body.entryType, 'feedback');
  assert.ok(body.createdAt);

  const csvContent = await fs.readFile(ctx.dataFilePath, 'utf8');
  const lines = csvContent.trimEnd().split('\n');
  assert.equal(lines.length, 2);
  assert.match(
    lines[1],
    /,feedback,,,,4,Muy buen ritmo y ejemplos claros\.,Testing automatizado con Node\.js$/
  );
  assert.equal(csvContent.includes('No debe guardarse'), false);
  assert.equal(csvContent.includes('no@example.com'), false);
});

test('POST /api/feedback returns 400 with camelCase fieldErrors for invalid rating, comment, or nextWorkshopTopic', async (t) => {
  const ctx = await startTestServer();
  t.after(ctx.close);

  const response = await fetch(`${ctx.baseUrl}/api/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      rating: 6,
      comment: 'z'.repeat(501),
      nextWorkshopTopic: 't'.repeat(201)
    })
  });

  assert.equal(response.status, 400);
  const body = await response.json();
  assert.equal(body.status, 'error');
  assert.ok(body.fieldErrors.rating);
  assert.ok(body.fieldErrors.comment);
  assert.ok(body.fieldErrors.nextWorkshopTopic);
});

test('GET / serves open-access HTML with both forms and without login or listing controls', async (t) => {
  const ctx = await startTestServer();
  t.after(ctx.close);

  const response = await fetch(`${ctx.baseUrl}/`);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.ok(html.includes('id="registrationForm"'));
  assert.ok(html.includes('id="feedbackForm"'));
  assert.ok(html.includes('name="nextWorkshopTopic"'));
  assert.equal(html.includes('type="password"'), false);
});

test('Forbidden read, edit, and delete /api/* routes return JSON 404', async (t) => {
  const ctx = await startTestServer();
  t.after(ctx.close);

  const forbiddenRequests = [
    ['GET', '/api/registrations'],
    ['GET', '/api/feedback'],
    ['PUT', '/api/registrations'],
    ['PATCH', '/api/registrations/1'],
    ['DELETE', '/api/registrations/1'],
    ['PUT', '/api/feedback'],
    ['DELETE', '/api/feedback/1'],
    ['POST', '/api/login']
  ];

  for (const [method, endpoint] of forbiddenRequests) {
    const response = await fetch(`${ctx.baseUrl}${endpoint}`, { method });
    assert.equal(response.status, 404, `${method} ${endpoint} should return 404`);
    const body = await response.json();
    assert.equal(body.status, 'error');
  }
});

test('Mixed concurrent POST /api/registrations and POST /api/feedback preserve all CSV rows', async (t) => {
  const ctx = await startTestServer();
  t.after(ctx.close);

  const requests = [];
  for (let index = 0; index < 10; index += 1) {
    requests.push(
      fetch(`${ctx.baseUrl}/api/registrations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attendeeName: `Persona ${index}`,
          attendeeRole: index % 2 === 0 ? 'Asistente' : 'Ponente'
        })
      })
    );
    requests.push(
      fetch(`${ctx.baseUrl}/api/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating: (index % 5) + 1,
          comment: `Comentario ${index}`,
          nextWorkshopTopic: index % 2 === 0 ? `Tema ${index}` : ''
        })
      })
    );
  }

  const responses = await Promise.all(requests);
  for (const response of responses) {
    assert.equal(response.status, 201);
  }

  const csvContent = await fs.readFile(ctx.dataFilePath, 'utf8');
  const lines = csvContent.trimEnd().split('\n');
  assert.equal(lines.length, 21);
});
