# Phase 1 HTTP & UI Contracts: Registro y Calificación de Talleres

**Feature**: `001-workshop-registration-feedback` | **Date**: 2026-12-10

Todos los nombres de propiedades JSON, parámetros, campos HTML y mensajes de error siguen estrictamente la convención `camelCase` (Principio IV). No existen rutas de autenticación, listado, edición ni eliminación (`FR-001`, `FR-009`, `FR-014`).

## 1. Endpoints HTTP

### `GET /` (y activos estáticos de `public/`)

- **Propósito**: Entregar la interfaz web HTML5/CSS3/JS Vanilla con los formularios independientes de registro de asistente y calificación anónima.
- **Autenticación**: Ninguna (acceso abierto).
- **Respuesta `200 OK`**: `text/html; charset=utf-8` (`public/index.html`) y archivos estáticos (`styles.css`, `app.js`).

---

### `POST /api/registrations`

Registra la asistencia de una persona en el taller único activo añadiendo una fila `"registration"` al archivo CSV único.

- **Headers**: `Content-Type: application/json`
- **Request Body (`camelCase`)**:

```json
{
  "attendeeName": "Ana María Pérez",
  "attendeeEmail": "ana@example.com",
  "attendeeRole": "Asistente"
}
```

- `attendeeName`: obligatorio, string no vacío tras `.trim()`, longitud `1..120`.
- `attendeeEmail`: opcional (puede omitirse o ser `""`), si tiene contenido debe tener longitud `<= 254` y formato email válido.
- `attendeeRole`: opcional (puede omitirse o ser `""`), si tiene contenido solo admite `"Asistente"` o `"Ponente"`.

- **Response `201 Created`**:

```json
{
  "status": "created",
  "entryType": "registration",
  "createdAt": "2026-12-10T23:35:00.000Z",
  "message": "Registro guardado correctamente."
}
```

- **Response `400 Bad Request`** (error de validación o JSON inválido):

```json
{
  "status": "error",
  "message": "Hay errores de validación en el registro.",
  "fieldErrors": {
    "attendeeName": "El nombre es obligatorio.",
    "attendeeEmail": "El correo electrónico no tiene un formato válido.",
    "attendeeRole": "El rol debe ser Asistente o Ponente."
  }
}
```

*(Solo se incluyen en `fieldErrors` los campos inválidos).*

- **Response `500 Internal Server Error`** (fallo de escritura en disco):

```json
{
  "status": "error",
  "message": "No fue posible guardar el registro en este momento."
}
```

---

### `POST /api/feedback`

Registra una calificación anónima del taller (`1` a `5`), comentario breve opcional y tema sugerido opcional para el próximo taller añadiendo una fila `"feedback"` al archivo CSV único, sin almacenar datos identificativos.

- **Headers**: `Content-Type: application/json`
- **Request Body (`camelCase`)**:

```json
{
  "rating": 5,
  "comment": "Muy práctico y claro el taller.",
  "nextWorkshopTopic": "Arquitectura orientada a eventos con Node.js"
}
```

- `rating`: obligatorio, entero estricto entre `1` y `5` (inclusive).
- `comment`: opcional (puede omitirse o ser `""`), string con longitud `<= 500` tras `.trim()`.
- `nextWorkshopTopic`: opcional (puede omitirse o ser `""`), string con longitud `<= 200` tras `.trim()`.

- **Response `201 Created`**:

```json
{
  "status": "created",
  "entryType": "feedback",
  "createdAt": "2026-12-10T23:36:00.000Z",
  "message": "Feedback anónimo guardado correctamente."
}
```

- **Response `400 Bad Request`**:

```json
{
  "status": "error",
  "message": "Hay errores de validación en el feedback.",
  "fieldErrors": {
    "rating": "La calificación debe ser un número entero entre 1 y 5.",
    "comment": "El comentario no puede superar los 500 caracteres.",
    "nextWorkshopTopic": "El tema sugerido no puede superar los 200 caracteres."
  }
}
```

- **Response `500 Internal Server Error`**:

```json
{
  "status": "error",
  "message": "No fue posible guardar el feedback en este momento."
}
```

---

### Rutas y Métodos Prohibidos / No Expuestos

| Ruta / Método | Comportamiento Esperado | Motivo |
|---|---|---|
| `GET /api/registrations`, `GET /api/feedback` | `404 Not Found` (o `405`) | Sin vistas de listado/consulta (`FR-014`) |
| `PUT`, `PATCH`, `DELETE` sobre cualquier `/api/*` | `404 Not Found` (o `405`) | Prohibido editar o borrar (`FR-009`) |
| Rutas de login/auth (`/login`, `/auth/*`) | Inexistentes (`404 Not Found`) | Sin autenticación (`FR-001`) |

## 2. Contrato de Interfaz de Usuario (`public/index.html` + `public/app.js`)

1. **Acceso directo**: Ambos formularios (`registrationForm` y `feedbackForm`) son visibles o conmutables directamente al cargar `/` sin login.
2. **Formulario de Registro (`registrationForm`)**:
   - Campos con atributos `name` en `camelCase`: `attendeeName` (obligatorio), `attendeeEmail` (opcional), `attendeeRole` (`<select>` opcional con opción vacía `"Selecciona un rol (opcional)"`, `"Asistente"`, `"Ponente"`).
   - Al enviar: deshabilita botón `submit` durante el `fetch` para evitar doble envío; ante `201`, limpia el formulario y muestra confirmación clara; ante `400`/`500`, conserva los datos ingresados y muestra errores por campo.
3. **Formulario de Feedback Anónimo (`feedbackForm`)**:
   - Aviso visible indicando que el feedback es 100% anónimo y no se asocia con el registro.
   - Campos con atributos `name` en `camelCase`: `rating` (selector de puntuación `1` a `5`, obligatorio), `comment` (`<textarea>` opcional, máximo 500 caracteres con contador de caracteres) y `nextWorkshopTopic` (campo de texto libre opcional para "¿Qué tema te gustaría en el próximo taller?", máximo 200 caracteres con contador de caracteres).
   - Al enviar: deshabilita botón `submit` durante el `fetch`; ante `201`, limpia el formulario y muestra confirmación; ante `400`/`500`, muestra error claro.
