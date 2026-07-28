# Matriz de Trazabilidad — EvidenciaSegura

> **Nota sobre ASVS**: Los identificadores ASVS se verificaron contra OWASP ASVS 5.0.0 (borrador disponible). Los marcados como `POR VERIFICAR` requieren comprobación contra la versión oficial publicada.

---

| ID | Requisito / Historia de Usuario | Amenaza (STRIDE) | V1 — Comportamiento inseguro | Corrección V2 | Archivo de prueba | OWASP Top 10:2025 | CWE | ASVS 5.0.0 | Evidencia |
|----|--------------------------------|-----------------|------------------------------|---------------|-------------------|-------------------|-----|-----------|-----------|
| TR-01 | El sistema autentica usuarios con contraseña | S-01 Suplantación por fuerza bruta | LAB-VULN-01: hash MD5; sin rate limiting | Argon2id; rate limiting 10 intentos/15 min | `v1-insecure/tests/auth.test.ts`<br>`v2-secure/tests/auth.test.ts` | A04 Cryptographic Failures | CWE-916 | V2.4.1 (POR VERIFICAR) | E01_auth_v1_hash-debil.png<br>E01_auth_v2_argon2id.png |
| TR-02 | Solo el dueño puede leer su evidencia | I-02 IDOR lectura | LAB-VULN-02: sin verificar owner en GET/:id | owner_id derivado de sesión; 403 en acceso ajeno | `v1-insecure/tests/idor.test.ts`<br>`v2-secure/tests/authz.test.ts` | A01 Broken Access Control | CWE-639 | V4.1.1 (POR VERIFICAR) | E02_idor_v1_lectura.png<br>E02_idor_v2_403.png |
| TR-03 | Solo el dueño puede modificar su evidencia | T-01 IDOR modificación | LAB-VULN-02: sin verificar owner en PATCH/:id | Verificación de propiedad en cada mutación | `v2-secure/tests/authz.test.ts` | A01 Broken Access Control | CWE-639 | V4.1.2 (POR VERIFICAR) | E03_idor_v1_modificacion.png |
| TR-04 | El sistema protege contra inyección SQL | I-03 SQL Injection | LAB-VULN-03: concatenación de input en búsqueda | Prisma ORM con parámetros | `v1-insecure/tests/sqli.test.ts`<br>`v2-secure/tests/sqli.test.ts` | A05 Injection | CWE-89 | V5.3.4 (POR VERIFICAR) | E04_sqli_v1_payload.png<br>E04_sqli_v2_orm.png |
| TR-05 | Los archivos subidos son validados | T-03 Archivo malicioso | LAB-VULN-04: solo extensión del cliente | Extensión + MIME + magic bytes + UUID + 5 MB | `v1-insecure/tests/upload.test.ts`<br>`v2-secure/tests/upload.test.ts` | A06 Insecure Design | CWE-434 | V12.1.1 (POR VERIFICAR) | E05_upload_v1_bypass.png<br>E05_upload_v2_rechazo.png |
| TR-06 | Los errores no exponen información interna | I-01 Stack trace | LAB-VULN-05: stack trace en respuesta | Mensajes genéricos + correlation_id en log | `v2-secure/tests/errors.test.ts` | A10 Mishandling Exceptions | CWE-209 | V7.4.1 (POR VERIFICAR) | E06_error_v1_stacktrace.png<br>E06_error_v2_generico.png |
| TR-07 | Los eventos de seguridad se registran | R-01 Repudio de acciones | LAB-VULN-06: sin logging de autenticación | Pino estructurado; login exitoso/fallido; CRUD | `v2-secure/tests/logging.test.ts` | A09 Security Logging Failures | CWE-778 | V8.1.1 (POR VERIFICAR) | E07_log_v1_ausente.png<br>E07_log_v2_estructurado.png |
| TR-08 | El sistema limita intentos de login | D-02 Login bombing | LAB-VULN-01: sin limitación de intentos | Rate limit 10 intentos / 15 min → 429 | `v2-secure/tests/ratelimit.test.ts` | A07 Authentication Failures | CWE-307 | V2.2.1 (POR VERIFICAR) | E08_ratelimit_v1_sin-limite.png<br>E08_ratelimit_v2_429.png |
| TR-09 | La sesión se invalida al cerrar sesión | S-02 Sesión activa post-logout | LAB-VULN-01: sesión sin destrucción | session.destroy() + cookie expirada | `v2-secure/tests/session.test.ts` | A07 Authentication Failures | CWE-613 | V3.3.1 (POR VERIFICAR) | E09_session_v2_logout.png |
| TR-10 | El ID de sesión se rota tras login | S-03 Session fixation | LAB-VULN-01: sin regenerate() | session.regenerate() post-autenticación | `v2-secure/tests/session.test.ts` | A07 Authentication Failures | CWE-384 | V3.2.1 (POR VERIFICAR) | E10_session_v2_regenerate.png |
| TR-11 | El rol admin se verifica en servidor | E-01 Escalada de privilegios | V1: check superficial o solo en cliente | Middleware de rol verificado en cada ruta admin | `v2-secure/tests/authz.test.ts` | A01 Broken Access Control | CWE-285 | V4.2.1 (POR VERIFICAR) | E11_admin_v2_rol.png |
| TR-12 | Los headers de seguridad HTTP están presentes | E Exposición web | LAB-VULN-05: sin Helmet | Helmet.js configurado + CSP | `v2-secure/tests/headers.test.ts` | A02 Security Misconfiguration | CWE-693 | V14.4.1 (POR VERIFICAR) | E12_headers_v2_helmet.png |
| TR-13 | El pipeline CI incluye SAST, SCA y scan de secretos | — | V1: sin pipeline | Semgrep + npm audit + Gitleaks en GitHub Actions | `.github/workflows/secure-ci.yml` | A06 Insecure Design | CWE-1104 | V14.3.1 (POR VERIFICAR) | E13_ci_pipeline_completo.png |

---

## Leyenda de Columnas

| Columna | Descripción |
|---------|-------------|
| ID | Identificador único del requisito de trazabilidad |
| Requisito | Historia de usuario o control de seguridad |
| Amenaza | Categoría STRIDE correspondiente |
| V1 | Comportamiento inseguro con etiqueta LAB-VULN |
| Corrección V2 | Control implementado en v2-secure |
| Archivo de prueba | Tests que demuestran fallo (V1) y control (V2) |
| OWASP 2025 | Categoría OWASP Top 10:2025 |
| CWE | Common Weakness Enumeration |
| ASVS 5.0.0 | Requisito verificable de OWASP ASVS 5.0.0 |
| Evidencia | Capturas o reportes que documentan el hallazgo |
