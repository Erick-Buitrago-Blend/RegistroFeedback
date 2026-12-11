# Implementation Plan: Registro y Calificación de Talleres

**Branch**: `001-workshop-registration-feedback` | **Date**: 2026-12-10 | **Spec**: [spec.md](./spec.md)

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Aplicación web monolítica en un único repositorio para el registro de asistentes y recolección
de feedback anónimo de un taller activo. El servidor Node.js con `express` minimalista en el
puerto `3000` sirve activos estáticos HTML5/CSS3/JS Vanilla desde `public/` sin paso de build
y expone únicamente `POST /api/registrations` y `POST /api/feedback`. Toda persistencia se
realiza mediante `fs.appendFile` (serializado en cola en memoria) sobre un único archivo CSV
en `data/workshopEntries.csv` con encabezados y contratos íntegramente en `camelCase`.

## Technical Context

**Language/Version**: JavaScript (ES Modules) en Node.js v26.15.0 (compatible Node.js >=20) y navegador moderno (ES2020+)

**Primary Dependencies**: `express` (única dependencia externa minimalista para enrutamiento HTTP, JSON y archivos estáticos); módulos nativos `node:fs/promises`, `node:path`; cero frameworks/librerías en frontend y cero ORMs

**Storage**: Archivo único CSV UTF-8 (`data/workshopEntries.csv`) en modo estricto solo-adición (*append-only* mediante `fs.appendFile`) con discriminador `entryType` (`"registration"` | `"feedback"`)

**Testing**: Ejecutor nativo de Node.js (`node --test`) con `node:assert/strict` y `fetch` nativo

**Target Platform**: Servidor Linux/local en puerto `3000` (`PORT` configurable) y navegadores web estándar de escritorio/móvil

**Project Type**: Aplicación web monolítica en repositorio único (servidor Express + activos estáticos Vanilla JS)

**Performance Goals**: Respuesta de envío percibida <200ms en red local y preservación íntegra del 100% de envíos concurrentes típicos de un taller (decenas a cientos de asistentes)

**Constraints**: Sin build step ni transpilación en frontend; sin login/autenticación; sin vistas de listado, edición ni borrado; archivo CSV único solo-adición; convención estricta `camelCase` en código, JSON, formularios y encabezados CSV

**Scale/Scope**: Un único taller activo por instancia; 2 formularios de envío; 1 archivo CSV único; suite automatizada completa en `tests/`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Principio I - Monorepo y Stack Nativo (JS Vanilla + Node.js)**: **PASS CON JUSTIFICACIÓN**. Todo reside en un único repositorio; el frontend utiliza únicamente HTML5/CSS3/JS Vanilla en `public/` sin frameworks ni build step. El backend usa Node.js y `express` minimalista como única dependencia externa, justificada explícitamente en `Complexity Tracking`.
- **Principio II - Persistencia Única en CSV Solo-Adición (Sin ORM)**: **PASS (resuelto con el usuario)**. Aunque la entrada inicial de planificación proponía dos archivos CSV, tras la verificación de puerta constitucional el usuario confirmó cumplir el Principio II utilizando un único archivo CSV (`data/workshopEntries.csv`) con columna `entryType`, escrito exclusivamente mediante `fs.appendFile` en modo solo-adición, sin bases de datos ni ORMs.
- **Principio III - Acceso Abierto Sin Autenticación**: **PASS**. Sin login, cuentas, sesiones, cookies ni tokens; todas las entradas se validan y sanitizan en servidor antes de persistirse.
- **Principio IV - Convención Estricta en camelCase**: **PASS**. Variables, funciones, módulos, campos de formularios HTML, payloads JSON y encabezados CSV (`createdAt,entryType,attendeeName,attendeeEmail,attendeeRole,rating,comment,nextWorkshopTopic`) siguen estrictamente `camelCase`.
- **Principio V - Simplicidad y Verificabilidad Directa**: **PASS**. Arquitectura mínima sin capas especulativas, protección RFC 4180 + anti-inyección de fórmulas en CSV y pruebas automatizadas en `tests/` con `node --test`.

**Post-Design Re-check (Phase 1)**: Revisados `research.md`, `data-model.md`, `contracts/http-api.md` y `quickstart.md`. Todos los contratos, el modelo de datos único y las rutas HTTP cumplen íntegramente los cinco principios constitucionales y todas las reglas de `spec.md` (incluidas las clarificaciones de `Session 2026-12-10`).

## Project Structure

### Documentation (this feature)

```text
specs/001-workshop-registration-feedback/
├── plan.md              # Este archivo (/speckit-plan)
├── research.md          # Decisiones técnicas Phase 0
├── data-model.md        # Esquema CSV único y reglas de validación Phase 1
├── quickstart.md        # Guía de ejecución y validación Phase 1
├── contracts/
│   └── http-api.md      # Contratos HTTP JSON y UI Phase 1
└── tasks.md             # Pendiente para /speckit-tasks
```

### Source Code (repository root)

```text
package.json
server.js                # Configuración Express, rutas POST y arranque en puerto 3000
lib/
├── validators.js        # Validación pura en camelCase (registro y feedback anónimo)
└── csvStore.js          # Cola secuencial append-only (fs.appendFile) + escape RFC 4180
public/
├── index.html           # Formularios accesibles de registro y feedback anónimo
├── styles.css           # Estilos CSS3 limpios y responsivos sin frameworks
└── app.js               # Lógica JS Vanilla (fetch, validaciones UX, anti doble envío)
data/
└── .gitkeep             # Carpeta destino para el CSV único (workshopEntries.csv)
tests/
├── validators.test.js   # Pruebas unitarias de validación y anonimato
├── csvStore.test.js     # Pruebas de append-only, concurrencia y escape CSV
└── server.test.js       # Pruebas de contrato HTTP end-to-end contra puerto efímero
```

**Structure Decision**: Se respeta la estructura solicitada (`public/`, `server.js`, `data/`, `tests/`) añadiendo únicamente `lib/` (dos módulos pequeños y puros) y `package.json` en la raíz para permitir pruebas unitarias aisladas con `node --test` y gestión de la única dependencia (`express`).

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Uso de `express` como dependencia externa en Node.js (Principio I prioriza módulos nativos con mínimas dependencias justificadas) | Requerido explícitamente en la arquitectura acordada para servir estáticos desde `public/`, parsear JSON y enrutar `POST` de forma legible y minimalista en un taller | Usar exclusivamente `node:http` y `node:fs` obliga a mantener código manual de MIME types, parsing de body y manejo de errores HTTP en `server.js`; `express` es una única dependencia madura y acotada |
