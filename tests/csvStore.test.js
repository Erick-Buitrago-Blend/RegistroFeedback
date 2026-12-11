import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createCsvStore, csvHeader } from '../lib/csvStore.js';

async function createTempCsvPath() {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'registro-feedback-csv-'));
  return path.join(tempDir, 'nested', 'workshopEntries.csv');
}

test('createCsvStore writes camelCase header once and appends rows without overwriting', async () => {
  const filePath = await createTempCsvPath();
  const store = createCsvStore({ filePath });

  await store.appendEntry({
    createdAt: '2026-12-10T18:00:00.000Z',
    entryType: 'registration',
    attendeeName: 'Ana Pérez',
    attendeeEmail: 'ana@example.com',
    attendeeRole: 'Asistente',
    rating: '',
    comment: '',
    nextWorkshopTopic: ''
  });

  await store.appendEntry({
    createdAt: '2026-12-10T18:05:00.000Z',
    entryType: 'feedback',
    attendeeName: '',
    attendeeEmail: '',
    attendeeRole: '',
    rating: 5,
    comment: 'Excelente taller',
    nextWorkshopTopic: 'Arquitectura hexagonal'
  });

  const content = await fs.readFile(filePath, 'utf8');
  const lines = content.trimEnd().split('\n');

  assert.equal(
    csvHeader,
    'createdAt,entryType,attendeeName,attendeeEmail,attendeeRole,rating,comment,nextWorkshopTopic'
  );
  assert.equal(lines.length, 3);
  assert.equal(lines[0], csvHeader);
  assert.equal(lines[1], '2026-12-10T18:00:00.000Z,registration,Ana Pérez,ana@example.com,Asistente,,,');
  assert.equal(
    lines[2],
    '2026-12-10T18:05:00.000Z,feedback,,,,5,Excelente taller,Arquitectura hexagonal'
  );
});

test('createCsvStore preserves prior rows across new store instances', async () => {
  const filePath = await createTempCsvPath();
  const firstStore = createCsvStore({ filePath });

  await firstStore.appendEntry({
    createdAt: '2026-12-10T18:00:00.000Z',
    entryType: 'registration',
    attendeeName: 'Luis Gómez',
    attendeeEmail: '',
    attendeeRole: '',
    rating: '',
    comment: ''
  });

  const secondStore = createCsvStore({ filePath });
  await secondStore.appendEntry({
    createdAt: '2026-12-10T18:01:00.000Z',
    entryType: 'registration',
    attendeeName: 'Marta Díaz',
    attendeeEmail: '',
    attendeeRole: 'Ponente',
    rating: '',
    comment: ''
  });

  const content = await fs.readFile(filePath, 'utf8');
  const lines = content.trimEnd().split('\n');
  assert.equal(lines.length, 3);
  assert.match(lines[1], /Luis Gómez/);
  assert.match(lines[2], /Marta Díaz/);
});

test('createCsvStore escapes RFC 4180 special characters and neutralizes formula injection', async () => {
  const filePath = await createTempCsvPath();
  const store = createCsvStore({ filePath });

  await store.appendEntry({
    createdAt: '2026-12-10T18:10:00.000Z',
    entryType: 'feedback',
    attendeeName: '',
    attendeeEmail: '',
    attendeeRole: '',
    rating: 4,
    comment: '=SUM(A1:A2), "muy bueno"\r\nsegunda línea',
    nextWorkshopTopic: '@tema, "avanzado"'
  });

  await store.appendEntry({
    createdAt: '2026-12-10T18:11:00.000Z',
    entryType: 'registration',
    attendeeName: '+cmd|calc',
    attendeeEmail: '',
    attendeeRole: '',
    rating: '',
    comment: '',
    nextWorkshopTopic: ''
  });

  const content = await fs.readFile(filePath, 'utf8');
  assert.ok(content.includes('"\'=SUM(A1:A2), ""muy bueno""\nsegunda línea"'));
  assert.ok(content.includes('"\'@tema, ""avanzado"""'));
  assert.ok(content.includes("'+cmd|calc"));
});

test('createCsvStore serializes concurrent appendEntry calls cleanly', async () => {
  const filePath = await createTempCsvPath();
  const store = createCsvStore({ filePath });
  const totalWrites = 25;

  await Promise.all(
    Array.from({ length: totalWrites }, (_, index) =>
      store.appendEntry({
        createdAt: `2026-12-10T18:20:${String(index).padStart(2, '0')}.000Z`,
        entryType: 'registration',
        attendeeName: `Asistente ${index}`,
        attendeeEmail: '',
        attendeeRole: 'Asistente',
        rating: '',
        comment: ''
      })
    )
  );

  const content = await fs.readFile(filePath, 'utf8');
  const lines = content.trimEnd().split('\n');
  assert.equal(lines.length, totalWrites + 1);
  assert.equal(lines[0], csvHeader);
  for (let index = 0; index < totalWrites; index += 1) {
    assert.ok(lines.some((line) => line.includes(`Asistente ${index},`)));
  }
});
