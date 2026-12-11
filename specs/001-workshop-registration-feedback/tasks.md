---

description: "Task list for Registro y Calificación de Talleres"
---

# Tasks: Registro y Calificación de Talleres

**Input**: Design documents from `/specs/001-workshop-registration-feedback/`

**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/http-api.md`, `quickstart.md`

**Tests**: Se incluyen tareas de pruebas automatizadas con `node --test` en `tests/` por mandato del Principio V y Flujo de Desarrollo y Calidad de `.specify/memory/constitution.md`.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Monorepo**: `server.js`, `lib/`, `public/`, `data/`, `tests/` en la raíz del repositorio según `plan.md`.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Inicialización del proyecto Node.js + Express minimalista y estructura de carpetas.

- [X] T001 Create repository directory structure (`lib/`, `public/`, `tests/`, and `data/.gitkeep`) per `specs/001-workshop-registration-feedback/plan.md`
- [X] T002 Create `package.json` (`"type": "module"`, `"start": "node server.js"`, `"test": "node --test"`, single dependency `express`) and `.gitignore` (`node_modules/`, `data/*.csv`) at repository root
- [X] T003 Install `express` dependency generating `package-lock.json` via `npm install`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Persistencia CSV única solo-adición, servidor Express base y shell visual HTML/CSS sin build step.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T004 [P] Write failing unit/integration tests for CSV header creation, sequential `fs.appendFile`, concurrent write ordering, RFC 4180 escaping, and formula injection neutralization in `tests/csvStore.test.js`
- [X] T005 Implement `createCsvStore` with sequential in-memory write queue, `node:fs/promises` `appendFile`, `camelCase` header (`createdAt,entryType,attendeeName,attendeeEmail,attendeeRole,rating,comment`), RFC 4180 escaping, and formula injection protection per `specs/001-workshop-registration-feedback/data-model.md` in `lib/csvStore.js`
- [X] T006 [P] Implement `createApp({ dataFilePath })` Express setup (`express.json()`, `express.static('public')`, malformed JSON `400` handler, and port `3000` startup guard) in `server.js`
- [X] T007 [P] Create base HTML5 shell in `public/index.html` and responsive Vanilla CSS layout in `public/styles.css` with no frontend frameworks or build step

**Checkpoint**: Foundation ready (`csvStore` probado en verde, servidor Express base y shell HTML/CSS listos).

---

## Phase 3: User Story 1 - Registro de Asistente al Taller (Priority: P1) 🎯 MVP

**Goal**: Permitir que cualquier asistente se registre sin login ingresando `attendeeName` obligatorio y opcionalmente `attendeeEmail` y `attendeeRole` (`Asistente` o `Ponente`), persistiendo una fila `"registration"` en el CSV único.

**Independent Test**: Abrir `/` o invocar `POST /api/registrations` con solo `attendeeName` y con los 3 campos válidos (`attendeeRole` en `["Asistente", "Ponente"]`), verificando `201 Created`, confirmación en UI y fila añadida en `data/workshopEntries.csv`; verificar `400 Bad Request` para nombre vacío, email malformado o rol fuera de lista.

### Tests for User Story 1

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [X] T008 [P] [US1] Write unit tests for `validateRegistration` covering `AttendeeRegistration.attendeeName`, `AttendeeRegistration.attendeeEmail`, and `AttendeeRegistration.attendeeRole` (`data-model.md`) in `tests/validators.test.js`
- [X] T009 [P] [US1] Write HTTP contract tests for `POST /api/registrations` (`201 Created`, `400 Bad Request` `fieldErrors`, and append-only preservation of prior CSV rows) in `tests/server.test.js`

### Implementation for User Story 1

- [X] T010 [P] [US1] Implement `validateRegistration` enforcing constraints from `specs/001-workshop-registration-feedback/data-model.md` for `AttendeeRegistration.attendeeName`, `AttendeeRegistration.attendeeEmail`, `AttendeeRegistration.attendeeRole`, `AttendeeRegistration.createdAt`, and `AttendeeRegistration.entryType` in `lib/validators.js`
- [X] T011 [US1] Implement `POST /api/registrations` route per `specs/001-workshop-registration-feedback/contracts/http-api.md` calling `validateRegistration` and `csvStore.appendEntry` in `server.js`
- [X] T012 [P] [US1] Add accessible `registrationForm` markup (`attendeeName`, `attendeeEmail`, closed `<select>` `attendeeRole` with `Asistente` and `Ponente`) in `public/index.html`
- [X] T013 [US1] Implement `registrationForm` fetch submission, inline error rendering, double-submit button disabling, and confirmation reset in `public/app.js`

**Checkpoint**: User Story 1 (MVP) es completamente funcional y verificable de forma independiente.

---

## Phase 4: User Story 2 - Calificación y Feedback Anónimo del Taller (Priority: P2)

**Goal**: Permitir que cualquier participante envíe una calificación anónima entera entre `1` y `5` con comentario breve opcional (`<= 500` caracteres) y respuesta opcional de texto libre a "¿qué tema te gustaría en el próximo taller?" (`<= 200` caracteres), guardando una fila `"feedback"` completamente desvinculada del registro de asistentes.

**Independent Test**: Abrir `/` o invocar `POST /api/feedback` con `rating` `1..5` (con y sin `comment` y `nextWorkshopTopic`, incluyendo caracteres especiales y campos extra de identidad que deben descartarse), verificando `201 Created`, fila `"feedback"` con `attendeeName`/`attendeeEmail`/`attendeeRole` vacíos en el CSV único y `400 Bad Request` para calificaciones, comentarios o temas sugeridos inválidos.

### Tests for User Story 2

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [X] T014 [P] [US2] Write unit tests for `validateFeedback` covering `WorkshopFeedback.rating`, `WorkshopFeedback.comment`, and strict stripping of identity fields (`data-model.md`) in `tests/validators.test.js`
- [X] T015 [P] [US2] Write HTTP contract tests for `POST /api/feedback` (`201 Created`, `400 Bad Request` `fieldErrors`, and empty `attendeeName`/`attendeeEmail`/`attendeeRole` columns in CSV) in `tests/server.test.js`

### Implementation for User Story 2

- [X] T016 [P] [US2] Implement `validateFeedback` enforcing constraints from `specs/001-workshop-registration-feedback/data-model.md` for `WorkshopFeedback.rating`, `WorkshopFeedback.comment`, `WorkshopFeedback.createdAt`, and `WorkshopFeedback.entryType` (forcing empty attendee columns) in `lib/validators.js`
- [X] T017 [US2] Implement `POST /api/feedback` route per `specs/001-workshop-registration-feedback/contracts/http-api.md` calling `validateFeedback` and `csvStore.appendEntry` in `server.js`
- [X] T018 [P] [US2] Add accessible anonymous `feedbackForm` markup (`rating` 1..5 selector, optional `comment` textarea with 500-char counter, and anonymity notice) in `public/index.html`
- [X] T019 [US2] Implement `feedbackForm` fetch submission, live character counter, double-submit button disabling, and confirmation reset in `public/app.js`

**Checkpoint**: User Stories 1 y 2 funcionan independientemente sobre el mismo CSV único.

---

## Phase 5: User Story 3 - Acceso Abierto e Inmutabilidad de Registros (Priority: P3)

**Goal**: Garantizar acceso directo sin autenticación, ausencia total de rutas/vistas de consulta, edición o borrado, y preservación íntegra de filas bajo envíos concurrentes mixtos.

**Independent Test**: Verificar `GET /` devuelve `200` sin redirección ni login, `GET /api/registrations`, `GET /api/feedback`, `PUT`, `PATCH` y `DELETE` devuelven `404`, y envíos concurrentes de registro y feedback conservan todas las filas en el CSV único sin sobrescritura.

### Tests for User Story 3

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [X] T020 [P] [US3] Write HTTP integration tests for open access without auth, `404` on forbidden `GET`/`PUT`/`PATCH`/`DELETE` `/api/*` paths, and mixed concurrent `POST /api/registrations` + `POST /api/feedback` preservation in `tests/server.test.js`

### Implementation for User Story 3

- [X] T021 [US3] Add explicit `/api/*` fallback handler returning JSON `404` for unsupported/forbidden methods and read paths per `specs/001-workshop-registration-feedback/contracts/http-api.md` in `server.js`
- [X] T022 [P] [US3] Refine navigation and independent section switching without login, listing, edit, or delete UI controls in `public/index.html` and `public/app.js`

**Checkpoint**: Todas las historias de usuario (US1, US2, US3) cumplen sus criterios de aceptación e inmutabilidad.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Auditoría constitucional (`camelCase`, cero ORMs, cero frameworks frontend) y validación final end-to-end.

- [X] T023 [P] Audit strict `camelCase` naming across `server.js`, `lib/validators.js`, `lib/csvStore.js`, `public/index.html`, and `public/app.js`
- [X] T024 Run full automated suite (`npm test`) and verify end-to-end steps from `specs/001-workshop-registration-feedback/quickstart.md`

---

## Phase 7: Incremental Update - Próximo Tema del Taller (US2)

**Purpose**: Agregar el campo opcional `nextWorkshopTopic` (`<= 200` caracteres, texto libre) para responder "¿qué tema te gustaría en el próximo taller?" en el flujo anónimo de US2 manteniendo el esquema único CSV y la convención `camelCase`.

### Tests for Incremental Update (US2)

- [X] T025 [P] [US2] Update CSV store tests for `nextWorkshopTopic` column in header and row serialization (including RFC 4180 escaping and formula injection neutralization) in `tests/csvStore.test.js`
- [X] T026 [P] [US2] Update unit tests for `validateRegistration` (empty `nextWorkshopTopic`) and `validateFeedback` (optional trimmed `nextWorkshopTopic <= 200` and rejection above 200 chars / non-string) in `tests/validators.test.js`
- [X] T027 [P] [US2] Update HTTP contract tests for `POST /api/feedback` accepting and persisting `nextWorkshopTopic` anonymously and returning `400 Bad Request` when `nextWorkshopTopic` is invalid in `tests/server.test.js`

### Implementation for Incremental Update (US2)

- [X] T028 [P] [US2] Add `nextWorkshopTopic` column to `csvColumns` (`createdAt,entryType,attendeeName,attendeeEmail,attendeeRole,rating,comment,nextWorkshopTopic`) in `lib/csvStore.js`
- [X] T029 [P] [US2] Update `validateRegistration` (`nextWorkshopTopic: ''`) and `validateFeedback` (optional trimmed `nextWorkshopTopic <= 200`) in `lib/validators.js`
- [X] T030 [P] [US2] Add optional `nextWorkshopTopic` free-text field (`"¿Qué tema te gustaría en el próximo taller? (opcional)"`, `maxlength="200"`, counter `0 / 200`, and error display) to `feedbackForm` in `public/index.html` and `public/app.js`
- [X] T031 Verify strict `camelCase` naming across updated files and run `npm test` to confirm all tests pass

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Sin dependencias; inicia inmediatamente (`T001` → `T002` → `T003`).
- **Foundational (Phase 2)**: Depende de Phase 1; bloquea todas las historias (`T004` → `T005`; `T006` y `T007` en paralelo).
- **User Story 1 (Phase 3 - P1)**: Depende de Phase 2.
- **User Story 2 (Phase 4 - P2)**: Depende de Phase 2 (puede ejecutarse tras Phase 3 o en paralelo cuidando archivos compartidos `lib/validators.js`, `server.js`, `public/index.html`, `public/app.js`).
- **User Story 3 (Phase 5 - P3)**: Depende de Phase 2 y complementa las rutas/UI de US1 y US2.
- **Polish (Phase 6)**: Depende de Phases 3, 4 y 5.

### User Story Dependencies

- **User Story 1 (P1)**: Independiente tras Foundational; entrega el MVP de registro.
- **User Story 2 (P2)**: Funcionalmente independiente de US1 (feedback anónimo sin registro previo).
- **User Story 3 (P3)**: Cierra el endurecimiento transversal de rutas prohibidas y concurrencia mixta sobre `server.js` y `public/`.

### Parallel Opportunities

- En Phase 2: `T004`, `T006` y `T007` trabajan en archivos distintos y pueden ejecutarse en paralelo.
- En US1: `T008` (`tests/validators.test.js`) y `T009` (`tests/server.test.js`) en paralelo; luego `T010` (`lib/validators.js`) y `T012` (`public/index.html`) en paralelo.
- En US2: `T014` y `T015` en paralelo; luego `T016` y `T018` en paralelo.
- En US3: `T021` (`server.js`) y `T022` (`public/index.html`, `public/app.js`) en paralelo.

---

## Parallel Example: User Story 1

```bash
# Tests primero en paralelo (archivos separados):
Task: "T008 [P] [US1] Unit tests for validateRegistration in tests/validators.test.js"
Task: "T009 [P] [US1] HTTP contract tests for POST /api/registrations in tests/server.test.js"

# Implementación desacoplada en paralelo (backend validator vs HTML form):
Task: "T010 [P] [US1] Implement validateRegistration in lib/validators.js"
Task: "T012 [P] [US1] Add registrationForm markup in public/index.html"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Completar Phase 1 (Setup) y Phase 2 (Foundational: `csvStore` + `server.js` base + shell `public/`).
2. Completar Phase 3 (User Story 1): pruebas `T008`-`T009` fallando primero, luego `T010`-`T013` hasta pasar en verde.
3. **STOP and VALIDATE**: Ejecutar `npm test` y validar registro mínimo y completo en el navegador.

### Incremental Delivery

1. Setup + Foundational → Base lista.
2. User Story 1 (P1) → Registro funcional (MVP).
3. User Story 2 (P2) → Calificación y feedback anónimo independiente.
4. User Story 3 (P3) → Endurecimiento de rutas prohibidas, no-login y concurrencia mixta.
5. Polish (`T023`-`T024`) → Auditoría `camelCase` y validación completa de `quickstart.md`.
