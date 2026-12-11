import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import express from 'express';
import { createCsvStore } from './lib/csvStore.js';
import { validateFeedback, validateRegistration } from './lib/validators.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
export const defaultDataFilePath = path.join(currentDir, 'data', 'workshopEntries.csv');
const publicDirPath = path.join(currentDir, 'public');

/**
 * Create and configure the minimalist Express application.
 * @param {{ dataFilePath?: string }} [options]
 */
export function createApp(options = {}) {
  const dataFilePath = options.dataFilePath || defaultDataFilePath;
  const csvStore = createCsvStore({ filePath: dataFilePath });
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && 'body' in error) {
      return res.status(400).json({
        status: 'error',
        message: 'El cuerpo de la petición JSON no es válido.'
      });
    }
    return next(error);
  });

  app.use(express.static(publicDirPath));

  app.post('/api/registrations', async (req, res) => {
    const validation = validateRegistration(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        status: 'error',
        message: 'Hay errores de validación en el registro.',
        fieldErrors: validation.fieldErrors
      });
    }

    try {
      await csvStore.appendEntry(validation.entry);
      return res.status(201).json({
        status: 'created',
        entryType: validation.entry.entryType,
        createdAt: validation.entry.createdAt,
        message: 'Registro guardado correctamente.'
      });
    } catch {
      return res.status(500).json({
        status: 'error',
        message: 'No fue posible guardar el registro en este momento.'
      });
    }
  });

  app.post('/api/feedback', async (req, res) => {
    const validation = validateFeedback(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        status: 'error',
        message: 'Hay errores de validación en el feedback.',
        fieldErrors: validation.fieldErrors
      });
    }

    try {
      await csvStore.appendEntry(validation.entry);
      return res.status(201).json({
        status: 'created',
        entryType: validation.entry.entryType,
        createdAt: validation.entry.createdAt,
        message: 'Feedback anónimo guardado correctamente.'
      });
    } catch {
      return res.status(500).json({
        status: 'error',
        message: 'No fue posible guardar el feedback en este momento.'
      });
    }
  });

  app.use('/api', (req, res) => {
    return res.status(404).json({
      status: 'error',
      message: 'Ruta o método no disponible.'
    });
  });

  app.locals.csvStore = csvStore;

  return app;
}

const isMainModule =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  const port = Number(process.env.PORT) || 3000;
  const app = createApp();
  app.listen(port, () => {
    console.log(`Servidor escuchando en http://localhost:${port}`);
  });
}
