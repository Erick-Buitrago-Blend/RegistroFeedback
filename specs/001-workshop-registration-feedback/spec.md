# Feature Specification: Registro y Calificación de Talleres

**Feature Branch**: `001-workshop-registration-feedback`

**Created**: 2026-12-10

**Status**: Draft

**Input**: User description: "será una app de registro y calificación de talleres.Historia 1: El registro será con nombre (email y rol opcionales). Historia 2: la calificación debe ser entre 1 y 5 junto con un pequeño comentario opcional. el feedback será anónimo, no relacionado con el asistente. No habrá login, ni borrado o edición de registros"

## Clarifications

### Session 2026-12-10

- Q: ¿La aplicación gestionará un único taller por instancia o permitirá seleccionar/indicar entre múltiples talleres al registrarse y calificar? → A: Un único taller activo por instancia (sin selector ni campo de taller en los formularios).
- Q: ¿La interfaz web debe incluir alguna vista de consulta (como lista de asistentes o resumen de calificaciones), o se limitará únicamente a los formularios de envío? → A: Solo formularios de registro y feedback con confirmación inmediata (sin vistas de listado ni resumen).
- Q: ¿El campo opcional `rol` en el registro de asistente debe ser texto libre o una lista cerrada de opciones predefinidas? → A: Lista cerrada de opciones predefinidas.
- Q: ¿Qué valores exactos debe permitir la lista cerrada del campo opcional `rol`? → A: `Asistente`, `Ponente`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Registro de Asistente al Taller (Priority: P1)

Un asistente accede directamente a la aplicación sin iniciar sesión para registrar su
participación en el taller ingresando su nombre completo y, de manera opcional, su
correo electrónico y su rol. Al enviar el formulario, recibe confirmación de que su
registro quedó guardado de forma permanente.

**Why this priority**: Es el punto de entrada principal del taller y habilita la
captura básica de asistencia desde el primer momento sin fricción de cuentas ni
credenciales.

**Independent Test**: Se puede probar de forma independiente abriendo la pantalla de
registro, completando únicamente el campo nombre (y opcionalmente email y rol),
enviando el formulario y verificando que se muestra confirmación exitosa y que el
registro persiste sin opciones de edición ni eliminación.

**Acceptance Scenarios**:

1. **Given** un asistente sin sesión iniciada en la pantalla de registro, **When** ingresa
   únicamente un nombre válido y envía el registro, **Then** el sistema acepta el
   registro, lo almacena de forma permanente y muestra un mensaje de confirmación.
2. **Given** un asistente en la pantalla de registro, **When** ingresa su nombre, un
   correo electrónico con formato válido y un rol opcional y envía el formulario,
   **Then** el sistema guarda los tres datos junto con la marca temporal del registro y
   confirma la operación.
3. **Given** un asistente en la pantalla de registro, **When** intenta enviar el
   formulario sin nombre o con un nombre compuesto solo por espacios en blanco,
   **Then** el sistema rechaza el envío, indica claramente que el nombre es obligatorio
   y no registra ningún dato.
4. **Given** un asistente en la pantalla de registro, **When** ingresa un correo
   electrónico opcional con formato inválido y envía el formulario, **Then** el sistema
   rechaza el envío solicitando un correo válido o dejar el campo vacío.

---

### User Story 2 - Calificación y Feedback Anónimo del Taller (Priority: P2)

Un participante del taller accede sin autenticación a la sección de calificación para
valorar el taller con una puntuación entera del 1 al 5 y, opcionalmente, añadir un
comentario breve y responder en texto libre a la pregunta "¿qué tema te gustaría en el
próximo taller?". El envío se registra de manera estrictamente anónima, sin asociarse
con ningún asistente registrado ni permitir ediciones o borrados posteriores.

**Why this priority**: Permite recoger la percepción real de calidad del taller y
sugerencias de próximos temas con privacidad garantizada, aportando valor independiente
incluso si un participante no se registró previamente en la aplicación.

**Independent Test**: Se puede probar de forma independiente accediendo directamente a
la sección de feedback, seleccionando una calificación entre 1 y 5 (con o sin
comentario y con o sin respuesta a "¿qué tema te gustaría en el próximo taller?"),
enviando la valoración y comprobando que se confirma el envío sin pedir identificación
ni almacenar referencia alguna al asistente.

**Acceptance Scenarios**:

1. **Given** un participante sin sesión iniciada en la vista de feedback, **When**
   selecciona una calificación entera entre 1 y 5 sin escribir comentario ni sugerir
   tema para el próximo taller y envía el formulario, **Then** el sistema guarda la
   calificación de forma anónima y muestra una confirmación.
2. **Given** un participante en la vista de feedback, **When** selecciona una
   calificación entre 1 y 5 e ingresa opcionalmente un comentario breve y/o una
   respuesta de texto libre a "¿qué tema te gustaría en el próximo taller?" dentro de los
   límites permitidos, **Then** el sistema guarda la calificación junto con los campos
   opcionales completados sin vincularlos a ningún nombre, correo ni registro de
   asistente.
3. **Given** un participante en la vista de feedback, **When** intenta enviar sin
   seleccionar calificación o con un valor fuera del rango entero 1 a 5, **Then** el
   sistema rechaza el envío e informa que la puntuación debe estar entre 1 y 5.
4. **Given** un participante en la vista de feedback, **When** ingresa un comentario o
   una respuesta al tema del próximo taller que supera el límite máximo de caracteres
   permitido, **Then** el sistema rechaza el envío o impide superar el límite mostrando
   una indicación clara al usuario.

---

### User Story 3 - Acceso Abierto e Inmutabilidad de Registros (Priority: P3)

Cualquier persona con acceso a la aplicación puede registrar asistencia o enviar
feedback de forma directa sin autenticación, teniendo la garantía de que ningún envío
previo puede consultarse para ser modificado ni eliminado desde la aplicación.

**Why this priority**: Asegura el cumplimiento de las reglas de apertura e
inmutabilidad de la información recolectada durante el taller.

**Independent Test**: Se puede probar verificando que no existen pantallas o flujos de
inicio de sesión y comprobando que tras realizar múltiples registros y calificaciones
no hay acciones disponibles para editar o eliminar entradas previas, y que los envíos
anteriores permanecen intactos tras cada nueva operación.

**Acceptance Scenarios**:

1. **Given** cualquier usuario que abre la aplicación por primera vez, **When** navega
   por las opciones disponibles, **Then** accede directamente al registro y al feedback
   sin barreras de inicio de sesión ni solicitud de contraseñas.
2. **Given** registros y calificaciones previamente enviados, **When** un usuario envía
   un nuevo registro o una nueva calificación, **Then** la nueva entrada se añade sin
   sobrescribir, alterar ni eliminar ninguna entrada anterior.

---

### Edge Cases

- ¿Qué ocurre si dos personas se registran con el mismo nombre o el mismo correo
  electrónico? El sistema acepta ambos registros como entradas independientes de
  adición continua sin sobrescribir el registro previo.
- ¿Qué ocurre si un usuario envía el formulario dos veces seguidas por error (doble
  clic)? La interfaz deshabilita temporalmente el botón durante el envío para evitar
  duplicados accidentales en una misma acción; si vuelve a completar y enviar después,
  se registra una nueva entrada.
- ¿Qué ocurre si el comentario, el tema sugerido para el próximo taller o el nombre
  contiene comas, comillas, saltos de línea o caracteres especiales? El sistema conserva el
  texto enviado de forma íntegra y segura sin corromper registros adyacentes ni
  interpretar fórmulas o código.
- ¿Qué ocurre si varios asistentes envían registros o feedback de forma simultánea?
  Todos los envíos válidos se conservan completos y ordenados sin pérdida ni mezcla de
  información entre entradas concurrentes.
- ¿Qué ocurre cuando un usuario intenta acceder a acciones de edición o eliminación de
  registros existentes? La aplicación no ofrece ni admite operaciones de modificación o
  borrado.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema DEBE permitir a cualquier visitante acceder directamente al
  flujo de registro de taller y al flujo de calificación sin inicio de sesión, registro
  de cuenta, contraseña ni verificación de identidad.
- **FR-002**: El sistema DEBE permitir registrar un asistente solicitando su nombre como
  campo obligatorio (texto no vacío tras eliminar espacios al inicio y al final).
- **FR-003**: El sistema DEBE ofrecer un campo opcional de correo electrónico y un campo
  opcional de rol con lista cerrada de opciones (`Asistente` o `Ponente`), permitiendo
  dejar uno o ambos sin especificar y rechazando cualquier otro valor no vacío para
  el rol.
- **FR-004**: Si el usuario ingresa un correo electrónico opcional, el sistema DEBE
  validar que cumpla con una estructura estándar de dirección de correo electrónico antes
  de aceptar el registro.
- **FR-005**: El sistema DEBE permitir enviar feedback del taller exigiendo una
  calificación numérica entera comprendida entre 1 y 5 (ambos inclusive).
- **FR-006**: El sistema DEBE ofrecer un campo de comentario breve opcional junto con la
  calificación, aceptando envíos sin comentario o con un comentario de hasta 500
  caracteres.
- **FR-007**: El sistema DEBE garantizar que cada envío de feedback sea estrictamente
  anónimo, sin solicitar, capturar ni asociar datos del asistente (nombre, correo, rol o
  identificador de registro previo) con la calificación, el comentario ni el tema
  sugerido para el próximo taller.
- **FR-008**: El sistema DEBE conservar cada registro de asistente y cada envío de
  feedback mediante adición continua e inmutable, garantizando que los envíos nuevos
  nunca sobrescriban, modifiquen ni eliminen registros anteriores.
- **FR-009**: El sistema NO DEBE exponer ninguna funcionalidad para editar o eliminar
  registros de asistencia ni calificaciones previamente enviadas.
- **FR-010**: El sistema DEBE mostrar confirmación clara al usuario cuando un registro o
  calificación se guarda correctamente, y mensajes de error comprensibles cuando falte
  un campo obligatorio o un valor sea inválido.
- **FR-011**: El sistema DEBE registrar la fecha y hora de recepción en cada entrada de
  asistencia y de feedback para mantener trazabilidad cronológica.
- **FR-012**: El sistema DEBE proteger la integridad de los datos almacenados frente a
  caracteres especiales (como comas, comillas o saltos de línea) y entradas maliciosas,
  preservando el contenido sin corromper otros registros.
- **FR-013**: El sistema DEBE operar para un único taller activo por instancia, sin
  requerir ni mostrar selector o campo identificador de taller en los formularios de
  registro o calificación.
- **FR-014**: El sistema DEBE limitarse a los flujos de envío de registro y feedback con
  confirmación inmediata, sin exponer vistas de listado, consulta, exportación ni
  resúmenes de registros o calificaciones en la interfaz de usuario.
- **FR-015**: El sistema DEBE ofrecer en el formulario de feedback anónimo un campo
  opcional de texto libre para responder a la pregunta "¿qué tema te gustaría en el
  próximo taller?", aceptando envíos sin respuesta o con un texto de hasta 200
  caracteres.

### Key Entities *(include if feature involves data)*

- **Registro de Asistente (AttendeeRegistration)**: Representa la inscripción de una
  persona al taller. Atributos clave: marca temporal de registro, tipo de entrada, nombre
  obligatorio, correo electrónico opcional y rol opcional (`Asistente`, `Ponente` o
  vacío). No admite edición ni borrado.
- **Feedback del Taller (WorkshopFeedback)**: Representa una valoración anónima del
  taller. Atributos clave: marca temporal de envío, tipo de entrada, calificación entera
  entre 1 y 5, comentario breve opcional y tema sugerido opcional para el próximo taller.
  No contiene vínculo ni referencia hacia ningún Registro de Asistente.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El 100% de los asistentes puede completar su registro al taller con solo su
  nombre en menos de 30 segundos, sin pasar por pasos de autenticación.
- **SC-002**: El 100% de los participantes puede enviar una calificación entre 1 y 5 (con
  o sin comentario ni tema sugerido opcionales) en menos de 30 segundos y sin ingresar
  datos personales.
- **SC-003**: El 100% de los envíos válidos consecutivos o concurrentes queda preservado
  íntegramente sin sobrescribir ni alterar ningún registro previo (0% de pérdida o
  sobrescritura de datos).
- **SC-004**: El 100% de las entradas de feedback almacenadas carece de cualquier dato
  identificativo o relación con registros de asistentes.
- **SC-005**: El 100% de los intentos con datos inválidos (nombre vacío, correo
  malformado, calificación fuera de 1-5, comentario mayor al límite o tema sugerido mayor
  al límite) recibe un mensaje de validación claro antes de persistirse.

## Assumptions

- Los límites de longitud razonables por defecto son: nombre entre 1 y 120 caracteres,
  correo electrónico hasta 254 caracteres, comentario breve opcional hasta 500
  caracteres y tema sugerido opcional para el próximo taller hasta 200 caracteres.
- Tanto los registros de asistencia como el feedback anónimo se distinguen por su tipo
  de entrada y marca temporal dentro del almacenamiento único inmutable, manteniendo
  desvinculados los registros de asistentes y las calificaciones.
- El acceso libre implica que no existen roles diferenciados (como administrador vs.
  asistente) dentro de la aplicación.
