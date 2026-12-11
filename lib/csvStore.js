import fs from 'node:fs/promises';
import path from 'node:path';

export const csvColumns = [
  'createdAt',
  'entryType',
  'attendeeName',
  'attendeeEmail',
  'attendeeRole',
  'rating',
  'comment',
  'nextWorkshopTopic'
];

export const csvHeader = csvColumns.join(',');

const formulaPrefixPattern = /^[=+\-@\t\r]/;

/**
 * Neutralize potential CSV formula injection and apply RFC 4180 quoting.
 * @param {unknown} rawValue
 * @returns {string}
 */
export function formatCsvCell(rawValue) {
  if (rawValue === null || rawValue === undefined) {
    return '';
  }

  let normalized = String(rawValue).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (normalized.length > 0 && formulaPrefixPattern.test(normalized)) {
    normalized = `'${normalized}`;
  }

  if (
    normalized.includes(',') ||
    normalized.includes('"') ||
    normalized.includes('\n')
  ) {
    return `"${normalized.replace(/"/g, '""')}"`;
  }

  return normalized;
}

/**
 * Format a full entry record into a single LF-terminated CSV row.
 * @param {Record<string, unknown>} entry
 * @returns {string}
 */
export function serializeCsvRow(entry) {
  const cells = csvColumns.map((columnName) => formatCsvCell(entry[columnName]));
  return `${cells.join(',')}\n`;
}

async function fileExistsAndHasContent(filePath) {
  try {
    const stat = await fs.stat(filePath);
    return stat.size > 0;
  } catch (error) {
    if (error && error.code === 'ENOENT') {
      return false;
    }
    throw error;
  }
}

/**
 * Create an append-only CSV store serialized through an in-memory Promise queue.
 * @param {{ filePath: string }} options
 */
export function createCsvStore({ filePath }) {
  let writeQueue = Promise.resolve();

  function appendEntry(entry) {
    const row = serializeCsvRow(entry);
    const pendingWrite = writeQueue.then(async () => {
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      const hasContent = await fileExistsAndHasContent(filePath);
      const payload = hasContent ? row : `${csvHeader}\n${row}`;
      await fs.appendFile(filePath, payload, 'utf8');
    });

    // Keep the queue alive even if one write fails so later writes can still proceed.
    writeQueue = pendingWrite.catch(() => {});
    return pendingWrite;
  }

  return { appendEntry };
}
