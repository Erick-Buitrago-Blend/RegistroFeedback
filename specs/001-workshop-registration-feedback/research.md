# Phase 0 Research: Registro y Calificación de Talleres

**Feature**: `001-workshop-registration-feedback` | **Date**: 2026-12-10

## 1. Runtime & Backend Framework (`Node.js` + `express`)

- **Decision**: Utilizar Node.js (probado en `v26.15.0`) con ES Modules (`"type": "module"` en `package.json`) y `express` minimalista como única dependencia externa de ejecución, escuchando en el puerto `3000` (con respaldo en variable de entorno `PORT`).
- **Rationale**: El usuario solicitó explícitamente `Node.js + Express minimalista` en el puerto `3000`. Usar Express reduce código repetitivo de parseo JSON (`express.json()`), servicio de archivos estáticos (`express.static`) y manejo uniforme de respuestas HTTP, manteniendo una superficie de dependencias mínima y justificada en `Complexity Tracking`.
- **Alternatives considered**:
  - `node:http` puro sin dependencias: cumple cero dependencias, pero exige implementar manualmente enrutamiento, tipos MIME estáticos y parseo seguro de cuerpos JSON; descartado tras confirmar con el usuario mantener Express minimalista.
  - Frameworks pesados (NestJS, Fastify con plugins): sobreingeniería para dos endpoints `POST` y archivos estáticos.

## 2. Persistencia en CSV Único Solo-Adición (`fs.appendFile`)

- **Decision**: Persistir tanto los registros de asistencia como el feedback anónimo en un único archivo CSV (`data/workshopEntries.csv`) usando `node:fs/promises` (`appendFile` / `access` / `mkdir`) con una cola de escritura secuencial en memoria.
- **Rationale**:
  - Cumple estrictamente el Principio II de [constitution.md](../../.specify/memory/constitution.md) ("Un único archivo CSV DEBE actuar como el exclusivo almacén de persistencia del sistema" y solo-adición sin sobrescritura).
  - La columna discriminadora `entryType` (`"registration"` | `"feedback"`) permite unificar ambos flujos en un esquema tabular fijo en `camelCase` (`createdAt,entryType,attendeeName,attendeeEmail,attendeeRole,rating,comment`) sin mezclar ni vincular filas de feedback con filas de asistentes.
  - Serializar las llamadas a `appendFile` mediante una cadena de promesas en memoria evita que escrituras concurrentes al final del taller intercalen bytes parciales o creen encabezados duplicados al inicializar el archivo.
- **Alternatives considered**:
  - Dos archivos CSV (`data/registrations.csv` y `data/feedback.csv`): rechazado en el *Constitution Check* por violar el Principio II tras confirmación explícita del usuario.
  - Escritura síncrona (`appendFileSync`): bloquea el *event loop* bajo concurrencia; la cola asíncrona sobre `fs.promises.appendFile` mantiene el orden secuencial sin bloquear otras respuestas HTTP ni parseo de solicitudes.

## 3. Serialización Segura CSV (RFC 4180 y Protección contra Inyección de Fórmulas)

- **Decision**: Implementar un serializador CSV dedicado que aplique escape RFC 4180 y neutralización de prefijos peligrosos antes de invocar `appendFile`.
- **Rationale**:
  - Todo valor que contenga coma (`,`), comillas dobles (`"`), salto de línea (`\n`) o retorno de carro (`\r`) se envuelve en comillas dobles y duplica las comillas internas (`""`).
  - Los saltos de línea `\r\n` o `\r` dentro de comentarios se normalizan a `\n` dentro del campo entrecomillado para mantener consistencia de formato.
  - Si un campo de texto libre (`attendeeName`, `comment`) comienza (tras o sin espacios iniciales) con `=`, `+`, `-`, `@`, `\t` o `\r`, se antepone una comilla simple (`'`) para prevenir *CSV Formula Injection* al abrir el archivo en hojas de cálculo (`FR-012` y Principio V).
- **Alternatives considered**:
  - Librería externa de CSV (`csv-stringify`, `papaparse`): innecesaria para serializar 7 columnas fijas en un único formato de salida; violaría la regla de mínimas dependencias externas.
  - Concatenación simple con `.join(',')`: insegura ante comas, comillas o saltos de línea en `comment` o `attendeeName`.

## 4. Validación Estricta y Convención `camelCase`

- **Decision**: Validar todas las entradas tanto en el navegador (feedback inmediato de UX) como de forma autoritativa en el servidor Node.js, usando exclusivamente identificadores, nombres de campos HTML, cargas JSON y encabezados CSV en `camelCase`.
- **Rationale**:
  - La validación del servidor garantiza integridad aunque lleguen peticiones HTTP directas fuera del formulario web (`FR-002`..`FR-006`, `SC-005`).
  - Usar los mismos nombres `camelCase` (`attendeeName`, `attendeeEmail`, `attendeeRole`, `rating`, `comment`) de punta a punta elimina mapeos intermedios (Principio IV).
  - Para `attendeeRole`, validar pertenencia exacta a `['Asistente', 'Ponente']` cuando el valor no sea vacío (`""` o `undefined`), según lo clarificado en `FR-003`.
- **Alternatives considered**:
  - Validación solo en cliente: insuficiente ante envíos directos o manipulados.

## 5. Front-end HTML/CSS/JS Vanilla Sin Build Step

- **Decision**: Servir archivos estáticos desde `public/` (`index.html`, `styles.css`, `app.js`) utilizando ES Modules nativos del navegador, Fetch API, validación declarativa HTML5 + JS y protección de doble envío deshabilitando el botón durante la petición en curso.
- **Rationale**: Cumple el Principio I (cero frameworks de frontend, cero transpilación o empaquetado) y mantiene accesibles ambos formularios de forma independiente en la pantalla principal sin login ni vistas de listado (`FR-001`, `FR-014`).
- **Alternatives considered**:
  - Páginas HTML separadas con recarga tradicional (`application/x-www-form-urlencoded`): funciona, pero `fetch` con JSON permite mostrar mensajes de validación/confirmación claros sin perder el contexto ni recargar la página, manteniendo fallback limpio y código mínimo.

## 6. Estrategia de Pruebas (`node --test`)

- **Decision**: Organizar pruebas automatizadas en `tests/` usando el ejecutor nativo `node --test` y `node:assert/strict`, desacoplando `createApp({ dataFilePath })` en `server.js` (o módulos internos importados) para ejecutar pruebas con archivos CSV temporales aislados sin tocar `data/workshopEntries.csv` de producción.
- **Rationale**: Cumple el Principio V, evita dependencias de testing externas (como Jest o Vitest) y permite verificar concurrencia, append-only real, `camelCase`, anonimato de feedback y contratos HTTP en segundos.
- **Alternatives considered**:
  - Jest / Mocha / Supertest: añaden dependencias innecesarias cuando Node 26 incluye `node:test`, `node:assert/strict` y `fetch` nativo global.
