<!--
SYNC IMPACT REPORT
Version change: 0.0.0 (uninitialized template) -> 1.0.0
Modified principles:
- PRINCIPLE_1_NAME (plantilla) -> I. Monorepo y Stack Nativo (JS Vanilla + Node.js)
- PRINCIPLE_2_NAME (plantilla) -> II. Persistencia Única en CSV Solo-Adición (Sin ORM)
- PRINCIPLE_3_NAME (plantilla) -> III. Acceso Abierto Sin Autenticación
- PRINCIPLE_4_NAME (plantilla) -> IV. Convención Estricta en camelCase
- PRINCIPLE_5_NAME (plantilla) -> V. Simplicidad y Verificabilidad Directa
Added sections:
- Restricciones Tecnológicas y de Datos (reemplaza SECTION_2_NAME)
- Flujo de Desarrollo y Calidad (reemplaza SECTION_3_NAME)
Removed sections:
- None
Follow-up TODOs:
- Confirmar que "CAV" en la solicitud inicial corresponde a "CSV" (Comma-Separated Values); la constitución asume CSV como formato de archivo único de persistencia.
-->
# RegistroFeedback Constitution

## Core Principles

### I. Monorepo y Stack Nativo (JS Vanilla + Node.js)

Todo el sistema de registro y feedback del taller DEBE residir en un único repositorio unificado.
El frontend DEBE implementarse exclusivamente con HTML5, CSS3 y JavaScript Vanilla (ES modules o
scripts nativos del navegador), quedando estrictamente prohibido cualquier framework o librería de
interfaz de frontend (incluidos React, Vue, Angular, Svelte, Next.js o equivalentes) así como
herramientas de transpilación o empaquetado innecesarias. El backend DEBE ejecutarse sobre
Node.js priorizando módulos nativos (`node:http`, `node:fs`, `node:path`, `node:crypto`) y
manteniendo cero o mínimas dependencias externas justificadas.

**Razón**: Un único repositorio con JavaScript estándar de extremo a extremo elimina complejidad
accidental, acelera la incorporación al taller y evita deuda de dependencias de frontend.

### II. Persistencia Única en CSV Solo-Adición (Sin ORM)

Un único archivo CSV DEBE actuar como el exclusivo almacén de persistencia del sistema. Toda
operación de escritura DEBE ejecutarse estrictamente en modo de solo adición (*append-only*),
agregando siempre nuevas filas al final del archivo; las filas existentes NO DEBEN ser
sobrescritas, modificadas ni eliminadas por ningún flujo de la aplicación. Queda estrictamente
prohibido el uso de bases de datos externas o embebidas (SQL o NoSQL) y de cualquier ORM o
*query builder* (como Prisma, Sequelize, TypeORM, Mongoose, Knex o similares).

**Razón**: Garantizar trazabilidad inmutable de cada registro y feedback recibido durante el taller
mediante un formato transparente, portable y manipulable directamente desde Node.js.

### III. Acceso Abierto Sin Autenticación

La aplicación NO DEBE implementar flujos de autenticación, registro de cuentas, contraseñas,
sesiones, cookies de identidad, tokens JWT, OAuth ni control de acceso basado en roles. Todas
las vistas de registro y envío de feedback del taller DEBEN ser accesibles de forma directa y
abierta. La ausencia de autenticación NO exime de validar formatos, tipos y longitudes de entrada
ni de sanitizar valores antes de persistirlos en el archivo CSV.

**Razón**: Reducir la fricción para los asistentes del taller y mantener el alcance acotado al
registro y la recolección de feedback sin gestión de identidad.

### IV. Convención Estricta en camelCase

Todo el código JavaScript (frontend y backend), incluyendo variables, constantes de ámbito local,
funciones, métodos, parámetros, propiedades de objetos, cargas útiles JSON, nombres de campos en
formularios y encabezados de columnas del archivo CSV, DEBE escribirse estrictamente en
`camelCase`. Las únicas excepciones permitidas son las API estándar del navegador o de Node.js y
los encabezados HTTP convencionales.

**Razón**: Unificar la nomenclatura entre la interfaz web, el servidor Node.js y el archivo CSV
evita transformaciones redundantes de claves y errores de mapeo.

### V. Simplicidad y Verificabilidad Directa

El diseño DEBE seguir el principio YAGNI, evitando abstracciones especulativas o capas
intermedias innecesarias. Toda lógica de negocio, validación de entradas, serialización segura de
filas CSV (incluyendo escape RFC 4180 y protección contra inyección de fórmulas) y operación de
adición al archivo DEBE ser verificable mediante pruebas automatizadas reproducibles usando el
ejecutor nativo de pruebas de Node.js (`node --test`).

**Razón**: Incluso en una aplicación ligera de taller, las garantías críticas (no sobrescritura del
CSV, `camelCase` y validaciones sin autenticación) requieren verificación automática confiable.

## Restricciones Tecnológicas y de Datos

- **Repositorio único**: Servidor Node.js, activos estáticos de frontend, pruebas y almacenamiento
  CSV configurados dentro del mismo repositorio.
- **Formato del archivo CSV**: Codificación UTF-8 con línea de encabezados en `camelCase` creada
  únicamente si el archivo no existe; todas las escrituras posteriores DEBEN anexar una fila
  completa terminada en salto de línea (`\n`).
- **Integridad concurrente**: Las operaciones de escritura al archivo CSV único DEBEN serializarse
  (por ejemplo, mediante cola en memoria o escritura secuencial asíncrona) para evitar corrupción
  de filas ante envíos simultáneos.
- **Tecnologías prohibidas**: Frameworks de frontend, ORMs, motores de bases de datos, librerías de
  autenticación o gestión de sesiones.

## Flujo de Desarrollo y Calidad

- Toda nueva funcionalidad DEBE partir de una especificación y plan conformes a esta constitución
  antes de escribir código de producción.
- Ningún cambio o revisión DEBE aprobarse si introduce frameworks de frontend, dependencias de ORM
  o base de datos, mecanismos de autenticación, sobrescritura de filas en el CSV o identificadores
  fuera de `camelCase`.
- Las pruebas automatizadas DEBEN comprobar explícitamente que las escrituras preservan intactas
  las filas previas del CSV único y que las cargas útiles y encabezados cumplen con `camelCase`.

## Governance

Esta constitución prevalece sobre cualquier otra práctica, convención ad-hoc o preferencia
individual dentro del repositorio. Toda propuesta de cambio arquitectónico o de reglas DEBE
verificarse contra estos principios antes de su implementación.

Las enmiendas a esta constitución requieren documentar el cambio propuesto, justificar su impacto y
actualizar la versión siguiendo versionado semántico (`MAJOR.MINOR.PATCH`):
- **MAJOR**: Eliminación o redefinición incompatible hacia atrás de un principio existente o regla
  inmutable (por ejemplo, cambiar la política de persistencia CSV o agregar autenticación).
- **MINOR**: Incorporación de un nuevo principio, nueva sección o ampliación material de reglas.
- **PATCH**: Aclaraciones editoriales, correcciones tipográficas o precisiones sin cambio semántico.

Todo pull request o revisión técnica DEBE incluir verificación explícita de cumplimiento
constitucional; cualquier complejidad adicional que aparente tensionar estos principios DEBE
justificarse por escrito antes de ser aceptada.

**Version**: 1.0.0 | **Ratified**: 2026-12-10 | **Last Amended**: 2026-12-10
