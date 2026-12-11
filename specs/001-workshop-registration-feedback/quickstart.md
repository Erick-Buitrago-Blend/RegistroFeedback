# Quickstart Validation Guide: Registro y Calificación de Talleres

**Feature**: `001-workshop-registration-feedback` | **Date**: 2026-12-10

Esta guía describe cómo instalar, ejecutar y validar de punta a punta la aplicación una vez implementada.

## Prerrequisitos

- Node.js `v20+` (verificado en entorno con `v26.15.0`) y `npm`.
- Sin base de datos externa, sin ORM y sin herramientas de compilación de frontend.

## Instalación y Arranque

1. Instalar dependencias de producción (`express` minimalista):

   ```bash
   npm install
   ```

2. Iniciar el servidor en el puerto `3000`:

   ```bash
   npm start
   ```

3. Abrir en el navegador `http://localhost:3000`.

## Validación Automatizada (`node --test`)

Ejecutar la suite completa de pruebas unitarias, persistencia CSV y contrato HTTP:

```bash
npm test
```

Resultados esperados:
- Pruebas unitarias de validación (`attendeeName`, `attendeeEmail`, `attendeeRole` en `["Asistente", "Ponente"]`, `rating` entero `1..5`, `comment` `<= 500`, `nextWorkshopTopic` `<= 200`) en verde.
- Pruebas de persistencia verificando la creación única de encabezado `camelCase` en `data/workshopEntries.csv`, adición secuencial sin sobrescritura (`fs.appendFile`), escape RFC 4180 y neutralización de fórmulas.
- Pruebas HTTP verificando `POST /api/registrations` y `POST /api/feedback` con `201 Created` / `400 Bad Request`, ausencia de autenticación, ausencia de rutas de listado/edición/borrado y anonimato de filas `"feedback"`.

## Validación Manual End-to-End

1. **Registro mínimo (Historia 1)**:
   - Acceder a `http://localhost:3000` sin iniciar sesión.
   - Completar únicamente `attendeeName` y enviar.
   - Verificar mensaje de confirmación y nueva fila `"registration"` en `data/workshopEntries.csv` siguiendo [data-model.md](./data-model.md).
2. **Registro completo y validación de rol**:
   - Enviar otro registro con `attendeeName`, `attendeeEmail` válido y `attendeeRole` = `"Ponente"`.
   - Verificar que la fila previa permanece intacta y la nueva fila se añade al final.
   - Comprobar mediante `curl` que un `attendeeRole` distinto de `"Asistente"` / `"Ponente"` devuelve `400 Bad Request` según [contracts/http-api.md](./contracts/http-api.md).
3. **Feedback anónimo (Historia 2)**:
   - Enviar una calificación `1..5` (con y sin comentario con comas, comillas y saltos de línea, y con o sin respuesta a "¿qué tema te gustaría en el próximo taller?").
   - Verificar confirmación en pantalla y comprobar en `data/workshopEntries.csv` que la fila `"feedback"` mantiene vacías `attendeeName`, `attendeeEmail` y `attendeeRole`.
4. **Inmutabilidad y ausencia de consulta/borrado (Historia 3)**:
   - Confirmar que la UI no ofrece login, listados de asistentes ni acciones de edición o eliminación.
   - Verificar que peticiones `GET /api/registrations`, `PUT` o `DELETE` no están habilitadas (`404`).
