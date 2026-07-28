# VULNERABILITIES.md — v1-insecure

> Este archivo documenta explícitamente las vulnerabilidades **intencionales** en esta versión de laboratorio.
> Ninguna de estas vulnerabilidades debe aparecer en `v2-secure`.

---

## LAB-VULN-01: Autenticación y contraseñas débiles

| Campo | Valor |
|-------|-------|
| **ID** | LAB-VULN-01 |
| **Severidad** | Alta |
| **OWASP Top 10:2025** | A04 Cryptographic Failures, A07 Authentication Failures |
| **CWE** | CWE-916 (hash débil), CWE-307 (sin rate limiting), CWE-384 (session fixation) |
| **ASVS 5.0.0** | V2.4.1, V2.2.1, V3.2.1 (POR VERIFICAR) |
| **Ubicación** | `src/services/auth.service.ts`, `src/app.ts` |
| **Causa raíz** | MD5 sin salt, sin rate limiting, cookie con `httpOnly: false`, sin `session.regenerate()` |
| **Precondición** | Acceso al formulario de login |
| **Activo afectado** | Credenciales de usuario, sesiones |
| **Impacto CIA** | C: Alto (credenciales reversibles). I: Alto. D: Medio. |
| **Evidencia prevista** | E07, E08 (hash MD5 en BD), E08 (cookie en consola del navegador) |
| **Corrección en V2** | Argon2id, rate limiting, `httpOnly: true`, `sameSite: 'lax'`, `session.regenerate()` |

**Comportamiento**:
- Las contraseñas se almacenan con `crypto.createHash('md5')` sin salt.
- Un usuario puede hacer intentos de login ilimitados.
- La cookie de sesión no tiene `httpOnly`, lo que permite leerla desde JavaScript (facilita XSS).
- Al hacer login, el ID de sesión no se regenera → session fixation posible.

---

## LAB-VULN-02: Control de acceso roto / IDOR

| Campo | Valor |
|-------|-------|
| **ID** | LAB-VULN-02 |
| **Severidad** | Alta |
| **OWASP Top 10:2025** | A01 Broken Access Control |
| **CWE** | CWE-639 (IDOR), CWE-285 (autorización insuficiente) |
| **ASVS 5.0.0** | V4.1.1, V4.1.2 (POR VERIFICAR) |
| **Ubicación** | `src/services/evidence.service.ts`, `src/routes/evidence.routes.ts` |
| **Causa raíz** | El servidor no verifica que el recurso solicitado pertenezca al usuario autenticado. El `owner_id` del cliente es aceptado. |
| **Precondición** | Dos cuentas de estudiante activas |
| **Activo afectado** | Evidencias de otros usuarios |
| **Impacto CIA** | C: Alto (lectura de datos ajenos). I: Alto (modificación). D: Alto (eliminación). |
| **Evidencia prevista** | E10 (lectura IDOR), E11 (modificación IDOR) |
| **Corrección en V2** | Verificar `evidence.ownerId === session.user.id` en cada GET/:id, PATCH, DELETE. `owner_id` derivado de sesión. |

**Demostración** (solo con datos ficticios de laboratorio):
1. Login como `student1@example.test`
2. Acceder a `GET /evidences/3` (evidencia de student2)
3. En V1: 200 OK. En V2: 403 Forbidden.

---

## LAB-VULN-03: Inyección SQL acotada

| Campo | Valor |
|-------|-------|
| **ID** | LAB-VULN-03 |
| **Severidad** | Alta |
| **OWASP Top 10:2025** | A05 Injection |
| **CWE** | CWE-89 (SQL Injection) |
| **ASVS 5.0.0** | V5.3.4 (POR VERIFICAR) |
| **Ubicación** | `src/repositories/evidence.repository.ts` — funciones `searchEvidences`, `findUserByEmailUnsafe` |
| **Causa raíz** | El input del usuario se concatena directamente en la cadena SQL. |
| **Precondición** | Campo de búsqueda accesible o endpoint de login |
| **Activo afectado** | Base de datos local de laboratorio |
| **Impacto CIA** | C: Alto (exposición de datos). I: Potencial. D: Potencial. |
| **Evidencia prevista** | E12 (payload en búsqueda), prueba `sqli.test.ts` |
| **Corrección en V2** | Prisma ORM con parámetros tipados. No concatenación de input. |

**Código vulnerable**:
```typescript
// LAB-VULN-03: concatenación directa
const sql = `SELECT * FROM "Evidence" WHERE title LIKE '%${query}%'`;
```

**Corrección V2**:
```typescript
// V2: Prisma ORM parametrizado
const results = await prisma.evidence.findMany({
  where: { title: { contains: query, mode: 'insensitive' } }
});
```

---

## LAB-VULN-04: Carga de archivos insuficientemente validada

| Campo | Valor |
|-------|-------|
| **ID** | LAB-VULN-04 |
| **Severidad** | Media |
| **OWASP Top 10:2025** | A06 Insecure Design |
| **CWE** | CWE-434 (upload sin restricción de tipo) |
| **ASVS 5.0.0** | V12.1.1 (POR VERIFICAR) |
| **Ubicación** | `src/routes/evidence.routes.ts` — configuración de multer |
| **Causa raíz** | Sin fileFilter, sin límite de tamaño, Content-Type declarado por el cliente es confiado. |
| **Precondición** | Usuario autenticado |
| **Activo afectado** | Almacenamiento local, integridad de archivos |
| **Impacto CIA** | I: Medio (archivos de tipo incorrecto). D: Medio (sin límite). |
| **Evidencia prevista** | E14 (archivo con MIME alterado aceptado) |
| **Corrección en V2** | Lista permitida (PDF, PNG, JPG, TXT), verificación de magic bytes, límite 5 MB, UUID para nombre almacenado. |

**Nota**: Incluso en V1, los archivos se guardan fuera de directorios ejecutables. La demostración usa archivos de texto inocuos con extensión alterada.

---

## LAB-VULN-05: Configuración y manejo de errores inseguros

| Campo | Valor |
|-------|-------|
| **ID** | LAB-VULN-05 |
| **Severidad** | Media |
| **OWASP Top 10:2025** | A02 Security Misconfiguration, A10 Mishandling of Exceptional Conditions |
| **CWE** | CWE-209 (información en mensajes de error), CWE-693 (sin headers de protección) |
| **ASVS 5.0.0** | V7.4.1, V14.4.1 (POR VERIFICAR) |
| **Ubicación** | `src/app.ts` (error handler), `Dockerfile` |
| **Causa raíz** | Stack trace en respuesta HTTP, sin Helmet, debug mode, Dockerfile con root user. |
| **Precondición** | Error en la aplicación |
| **Activo afectado** | Información interna del sistema |
| **Impacto CIA** | C: Medio (exposición de rutas internas). I: Bajo. D: Bajo. |
| **Evidencia prevista** | E16 (stack trace visible en respuesta) |
| **Corrección en V2** | Mensajes genéricos con correlation_id, Helmet, NODE_ENV=production, usuario no-root. |

---

## LAB-VULN-06: Registros insuficientes

| Campo | Valor |
|-------|-------|
| **ID** | LAB-VULN-06 |
| **Severidad** | Media |
| **OWASP Top 10:2025** | A09 Security Logging and Alerting Failures |
| **CWE** | CWE-778 (logging insuficiente) |
| **ASVS 5.0.0** | V8.1.1 (POR VERIFICAR) |
| **Ubicación** | Todo el código de v1-insecure |
| **Causa raíz** | No se registran eventos de autenticación, autorización, carga, modificación ni eliminación. |
| **Precondición** | Cualquier operación en la app |
| **Activo afectado** | Trazabilidad de eventos, capacidad de respuesta a incidentes |
| **Impacto CIA** | C: Bajo. I: Bajo. D: Bajo. (impacto indirecto: dificulta detectar ataques) |
| **Evidencia prevista** | E18 (logs ausentes), E19 (logs presentes en V2) |
| **Corrección en V2** | Pino con correlation_id, actor, acción, recurso y resultado en cada evento. |

---

## LAB-VULN-07 (opcional): XSS almacenado

| Campo | Valor |
|-------|-------|
| **ID** | LAB-VULN-07 |
| **Severidad** | Media |
| **OWASP Top 10:2025** | A03 Injection (XSS) |
| **CWE** | CWE-79 (XSS) |
| **ASVS 5.0.0** | V5.3.3 (POR VERIFICAR) |
| **Ubicación** | `src/views/evidences/show.ejs` — uso de `<%-` en lugar de `<%= %>` |
| **Causa raíz** | La descripción se renderiza sin escape HTML. |
| **Precondición** | Usuario puede crear/editar una evidencia con HTML en la descripción |
| **Activo afectado** | Otros usuarios que vean la evidencia |
| **Impacto CIA** | C: Medio (XSS puede exfiltrar cookies en V1 por combinación con LAB-VULN-01). |
| **Evidencia prevista** | Prueba con `<b>test-xss-lab</b>` en descripción, verificar que se renderiza como HTML |
| **Corrección en V2** | Usar `<%= %>` (escape automático de EJS) + CSP header via Helmet. |

**Nota**: La prueba de demostración usa únicamente marcadores HTML inocuos como `<b>texto</b>`. No usar scripts que exfiltren datos.
