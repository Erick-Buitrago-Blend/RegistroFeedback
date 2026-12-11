# Phase 1 Data Model: Registro y Calificación de Talleres

**Feature**: `001-workshop-registration-feedback` | **Date**: 2026-12-10

## 1. Almacenamiento Único CSV (`data/workshopEntries.csv`)

Todas las entradas se almacenan en un único archivo CSV UTF-8 (`data/workshopEntries.csv`) en modo estrictamente solo-adición (*append-only* mediante `fs.appendFile`). Si el archivo no existe al momento de la primera escritura, se crea el directorio `data/` (si falta) y se escribe primero la línea de encabezados en `camelCase`:

```csv
createdAt,entryType,attendeeName,attendeeEmail,attendeeRole,rating,comment,nextWorkshopTopic
```

### Columnas del Esquema Único (`camelCase`)

| Columna | Tipo Lógico | Aplicabilidad | Reglas y Restricciones |
|---|---|---|---|
| `createdAt` | String (ISO-8601 UTC) | Ambas entidades | Generada por el servidor en el momento de persistir (p. ej. `2026-12-10T23:35:00.000Z`). |
| `entryType` | Enum string | Ambas entidades | Valores permitidos: `"registration"` o `"feedback"`. |
| `attendeeName` | String | Solo `"registration"` | Obligatorio en registro (1..120 caracteres tras `trim()`). Siempre `""` en `"feedback"`. |
| `attendeeEmail` | String | Solo `"registration"` | Opcional en registro (<=254 caracteres; formato email válido si no está vacío). Siempre `""` en `"feedback"`. |
| `attendeeRole` | Enum string | Solo `"registration"` | Opcional en registro (`""`, `"Asistente"`, `"Ponente"`). Siempre `""` en `"feedback"`. |
| `rating` | Integer (1..5) | Solo `"feedback"` | Obligatorio en feedback (entero `1`, `2`, `3`, `4` o `5`). Siempre `""` en `"registration"`. |
| `comment` | String | Solo `"feedback"` | Opcional en feedback (<=500 caracteres tras `trim()`). Siempre `""` en `"registration"`. |
| `nextWorkshopTopic` | String | Solo `"feedback"` | Opcional en feedback (<=200 caracteres tras `trim()`). Respuesta libre a "¿qué tema te gustaría en el próximo taller?". Siempre `""` en `"registration"`. |

## 2. Entidades del Dominio

### `AttendeeRegistration` (`entryType = "registration"`)

Representa la inscripción inmutable de un asistente al taller único activo.

- **Campos de entrada (JSON / formulario)**:
  - `attendeeName` (`string`, obligatorio):
    - Se aplica `.trim()`.
    - No debe ser vacío (`length >= 1`) y debe ser `<= 120` caracteres.
  - `attendeeEmail` (`string`, opcional):
    - Si se omite o es `""` tras `.trim()`, se guarda `""`.
    - Si tiene contenido, `length <= 254` y debe cumplir formato estándar de email (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`).
  - `attendeeRole` (`string`, opcional):
    - Si se omite o es `""` tras `.trim()`, se guarda `""`.
    - Si tiene contenido, debe coincidir exactamente con `"Asistente"` o `"Ponente"`.
- **Campos generados por el servidor**:
  - `createdAt`: ISO-8601 UTC.
  - `entryType`: `"registration"`.
  - `rating`: `""`.
  - `comment`: `""`.
  - `nextWorkshopTopic`: `""`.
- **Invariantes**:
  - No existe identificador único que restrinja duplicados: múltiples registros con igual nombre o correo crean nuevas filas al final del archivo.
  - No existen transiciones de estado de edición ni borrado (*append-only* permanente).

### `WorkshopFeedback` (`entryType = "feedback"`)

Representa una calificación anónima del taller único activo, completamente desvinculada de cualquier `AttendeeRegistration`.

- **Campos de entrada (JSON / formulario)**:
  - `rating` (`number | string numérico`, obligatorio):
    - Debe interpretarse como número entero estricto (`Number.isInteger(parsed)`), con valor `1 <= rating <= 5`.
    - Rechaza decimales (`4.5`), texto no numérico, `null`, `undefined`, `0`, `6` o negativos.
  - `comment` (`string`, opcional):
    - Si se omite o es `""` tras `.trim()`, se guarda `""`.
    - Si tiene contenido, `length <= 500` caracteres tras `.trim()`.
  - `nextWorkshopTopic` (`string`, opcional):
    - Texto libre para responder "¿qué tema te gustaría en el próximo taller?".
    - Si se omite o es `""` tras `.trim()`, se guarda `""`.
    - Si tiene contenido, `length <= 200` caracteres tras `.trim()`.
- **Campos generados por el servidor**:
  - `createdAt`: ISO-8601 UTC.
  - `entryType`: `"feedback"`.
  - `attendeeName`: `""` (siempre vacío).
  - `attendeeEmail`: `""` (siempre vacío).
  - `attendeeRole`: `""` (siempre vacío).
- **Invariantes de anonimato**:
  - Cualquier campo extra de identidad enviado en el payload de feedback (p. ej. `attendeeName`, `attendeeEmail`, `attendeeRole`) es ignorado o rechazado y nunca se persiste.
  - No existen transiciones de estado de edición ni borrado (*append-only* permanente).

## 3. Reglas de Serialización e Integridad CSV

1. **Neutralización de fórmulas (CSV Injection)**:
   - En `attendeeName`, `comment` y `nextWorkshopTopic`, si el texto normalizado comienza por `=`, `+`, `-`, `@`, `\t` o `\r`, se antepone `'` antes de escapar la celda.
2. **Escape RFC 4180**:
   - Se normalizan `\r\n` y `\r` a `\n`.
   - Si el valor contiene `,`, `"`, o `\n`, se reemplaza `"` por `""` y se encierra la celda entre `"..."`.
3. **Terminación de línea y concurrencia**:
   - Cada fila escrita termina con `\n`.
   - Las escrituras se encolan secuencialmente en memoria para garantizar atomicidad lógica por fila ante envíos simultáneos sin sobrescribir filas existentes.
