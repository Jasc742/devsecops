# Plan de Pruebas — EvidenciaSegura

---

## 1. Objetivo

Definir las pruebas funcionales y de seguridad que demuestran el comportamiento de `v1-insecure` y los controles de `v2-secure`, garantizando trazabilidad entre hallazgo, corrección y evidencia.

---

## 2. Herramientas

| Herramienta | Propósito | Versión |
|-------------|-----------|---------|
| Jest | Framework de pruebas unitarias e integración | ^29 |
| Supertest | Pruebas HTTP de la API | ^6 |
| ts-jest | Transpilador TS para Jest | ^29 |
| Semgrep | SAST — análisis estático | latest |
| npm audit | SCA — dependencias vulnerables | (npm built-in) |
| Gitleaks | Detección de secretos en Git | latest |
| Trivy | Escaneo de imagen Docker | latest |
| OWASP ZAP | DAST — pruebas dinámicas en CI | latest |

---

## 3. Categorías de Pruebas

### 3.1 Pruebas Funcionales (ambas versiones)

| ID | Descripción | Método HTTP | Resultado Esperado |
|----|-------------|-------------|-------------------|
| FT-01 | Login con credenciales válidas | POST /auth/login | 302 → /evidences |
| FT-02 | Login con credenciales inválidas | POST /auth/login | 401 o redirección con error |
| FT-03 | Logout | POST /auth/logout | 302 → /login |
| FT-04 | Listar evidencias propias | GET /evidences | 200 + lista |
| FT-05 | Crear evidencia | POST /evidences | 201 o redirect |
| FT-06 | Ver evidencia individual | GET /evidences/:id | 200 + detalle |
| FT-07 | Actualizar evidencia | PATCH /evidences/:id | 200 o redirect |
| FT-08 | Eliminar evidencia | DELETE /evidences/:id | 200/204 o redirect |
| FT-09 | Subir archivo válido | POST /evidences/:id/file | 200 o redirect |
| FT-10 | Descargar archivo propio | GET /evidences/:id/file | 200 + Content-Disposition |
| FT-11 | Ver panel admin | GET /admin/evidences | 200 como admin |
| FT-12 | Panel admin inaccesible a student | GET /admin/evidences | 403 como student |

### 3.2 Pruebas de Seguridad Comparativas

Para cada hallazgo, se ejecuta en la misma suite:
- `describe('V1 — fallo')` → prueba que **demuestra** la vulnerabilidad
- `describe('V2 — control')` → prueba que **verifica** el control

| ID Prueba | Hallazgo | V1 Espera | V2 Espera | Archivo |
|-----------|----------|-----------|-----------|---------|
| ST-01 | LAB-VULN-01: Hash débil | MD5 hash en BD | Argon2id hash en BD | `auth.test.ts` |
| ST-02 | LAB-VULN-01: Sin rate limit | 200 tras 50 intentos | 429 tras umbral | `ratelimit.test.ts` |
| ST-03 | LAB-VULN-02: IDOR lectura | 200 con id de otro usuario | 403 o 404 | `idor.test.ts` / `authz.test.ts` |
| ST-04 | LAB-VULN-02: IDOR modificación | 200 al modificar ajeno | 403 | `idor.test.ts` / `authz.test.ts` |
| ST-05 | LAB-VULN-03: SQL injection | Datos retornados con payload | 400 o resultado vacío | `sqli.test.ts` |
| ST-06 | LAB-VULN-04: Upload bypass | 200 con MIME/extensión alterada | 400/415 | `upload.test.ts` |
| ST-07 | LAB-VULN-05: Stack trace | Stack trace en body | Mensaje genérico + correlation_id | `errors.test.ts` |
| ST-08 | LAB-VULN-06: Sin logging | Sin entrada en log | Entrada estructurada en Pino | `logging.test.ts` |
| ST-09 | LAB-VULN-01: Session fixation | Mismo ID antes/después login | ID diferente post-login | `session.test.ts` |
| ST-10 | Headers HTTP | Sin X-Frame-Options, etc. | Helmet headers presentes | `headers.test.ts` |

---

## 4. Entorno de Pruebas

- **Base de datos**: PostgreSQL de prueba, sembrada con datos ficticios antes de cada suite.
- **Usuarios de prueba**: `student1@example.test`, `student2@example.test`, `admin@example.test`.
- **Aislamiento**: Cada `describe` usa `beforeAll` para sembrar y `afterAll` para limpiar.
- **No hay datos reales**: Todos los datos son ficticios de laboratorio.

---

## 5. Criterios de Aceptación

| Criterio | V1-insecure | V2-secure |
|----------|-------------|-----------|
| Pruebas funcionales pasan | ✓ | ✓ |
| Pruebas de fallo de seguridad pasan (demuestran vulnerabilidad) | ✓ | N/A |
| Pruebas de control pasan (verifican corrección) | N/A | ✓ |
| Cobertura de líneas > 70% | No requerido | ✓ |
| Sin secretos en código | N/A | ✓ (Gitleaks) |

---

## 6. Ejecución

```bash
# v1-insecure
cd v1-insecure
npm ci
npm test -- --coverage

# v2-secure
cd v2-secure
npm ci
npm test -- --coverage

# Ver reporte de cobertura
open v2-secure/coverage/lcov-report/index.html
```
