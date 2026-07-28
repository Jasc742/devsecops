# Esquema del Informe Técnico — EvidenciaSegura

> Este documento es una plantilla/guía para redactar el informe final del proyecto académico.

---

## 1. Portada

```
Universidad: ___________________________
Facultad:    ___________________________
Curso:       Seguridad de Aplicaciones / DevSecOps
Título:      EvidenciaSegura: Análisis Comparativo de Vulnerabilidades Web
             y Prácticas DevSecOps en una Aplicación Node.js/TypeScript
Docente:     ___________________________
Autor(es):   ___________________________
Lugar:       ___________________________
Fecha:       ___________________________
```

---

## 2. Resumen Ejecutivo

Describir en no más de una página:
- Contexto: aplicación académica de gestión de evidencias
- Método: comparación V1 insegura vs. V2 segura
- Principales riesgos identificados (máx. 3 frases)
- Controles aplicados y resultado
- Conclusión breve

---

## 3. Introducción

- Problema que motiva el proyecto
- Relación con seguridad de aplicaciones web modernas
- Importancia del Secure SDLC y DevSecOps
- Estructura del documento

---

## 4. Objetivos

### 4.1 Objetivo General
Construir, documentar y analizar comparativamente dos versiones de una aplicación web, demostrando el impacto de las vulnerabilidades del OWASP Top 10:2025 y la eficacia de los controles DevSecOps.

### 4.2 Objetivos Específicos
- OE-01: Implementar `v1-insecure` con al menos 6 vulnerabilidades controladas y documentadas.
- OE-02: Implementar `v2-secure` con controles que mitiguen cada vulnerabilidad de V1.
- OE-03: Crear pruebas automatizadas que demuestren el fallo en V1 y el control en V2.
- OE-04: Construir un pipeline CI/CD con análisis SAST, SCA, secretos, imagen y DAST.
- OE-05: Producir una matriz de trazabilidad que vincule hallazgos, controles, pruebas y estándares.

---

## 5. Alcance y Limitaciones

### En alcance
- Aplicación web local (Node.js + Express + PostgreSQL)
- Vulnerabilidades: autenticación, autorización, inyección, archivos, configuración, logging
- DevSecOps para `v2-secure`: Semgrep, npm audit, Gitleaks, Trivy, ZAP
- Datos de laboratorio únicamente

### Fuera de alcance
- TLS/HTTPS (requiere infraestructura externa; documentado como recomendación)
- Antivirus real sobre archivos subidos
- SOC / alertas en tiempo real
- Autenticación multifactor
- Despliegue en nube

---

## 6. Marco Conceptual

### 6.1 CIA (Confidencialidad, Integridad, Disponibilidad)
### 6.2 Amenaza, Vulnerabilidad y Riesgo
### 6.3 OWASP Top 10:2025 — Marco de Concientización
### 6.4 OWASP ASVS 5.0.0 — Lista Verificable de Controles
### 6.5 Autenticación vs. Autorización
### 6.6 SAST, SCA y DAST
### 6.7 Hardening de aplicaciones y contenedores
### 6.8 DevSecOps / Secure SDLC

> **Nota terminológica**: El proceso se denomina **DevSecOps** (seguridad integrada desde requisitos hasta CI y mantenimiento). "SecDevOps" puede aparecer en algunas fuentes como término alternativo.

---

## 7. Contexto Inicial y Requisitos

### 7.1 Actores
- Estudiante (`student`): gestiona sus propias evidencias
- Administrador (`admin`): consulta y modera todos los registros

### 7.2 Historias de Usuario
- Como estudiante, quiero autenticarme para acceder al sistema.
- Como estudiante, quiero crear, editar y eliminar mis evidencias.
- Como estudiante, quiero adjuntar un archivo a cada evidencia.
- Como admin, quiero listar y moderar todas las evidencias.

### 7.3 Endpoints Principales
Ver [`../v1-insecure/README.md`](../v1-insecure/README.md) y [`../v2-secure/README.md`](../v2-secure/README.md).

### 7.4 Criterios de Aceptación Generales
Ver [`../docs/traceability-matrix.md`](../docs/traceability-matrix.md).

---

## 8. Arquitectura V1

- Diagrama de componentes
- Flujo de datos (login → sesión → CRUD → archivos)
- Decisiones inseguras documentadas (con referencia a LAB-VULN-XX)
- Modelo de datos (tabla Evidence)

---

## 9. Metodología de Evaluación

- Revisión de código (análisis estático manual + Semgrep)
- Pruebas manuales controladas con dos cuentas ficticias
- Pruebas automatizadas Jest + Supertest
- Análisis de composición de software (npm audit)
- Escaneo de contenedor (Trivy)
- DAST (OWASP ZAP Baseline)

---

## 10. Hallazgos V1

Por cada hallazgo, usar la plantilla:

```
ID y título:            LAB-VULN-01: Contraseñas con hash débil (MD5)
Severidad y criterio:   Alta — CVSS v3.1 ~7.5 (referencial, no calculado)
Categoría OWASP/CWE/ASVS: A04 / CWE-916 / ASVS V2.4.1 (POR VERIFICAR)
Componente y versión:   v1-insecure/src/services/auth.service.ts
Descripción:            Las contraseñas se almacenan con MD5 sin salt.
Precondiciones:         Acceso a la base de datos o dump de la tabla users.
Pasos de reproducción:  1. Iniciar laboratorio. 2. Revisar hash en BD.
Resultado observado:    Hash MD5 de 32 caracteres, crackeable en segundos.
Resultado esperado:     Hash Argon2id irreversible en tiempo razonable.
Causa raíz:             Uso de crypto.createHash('md5') sin salt.
Impacto CIA:            C: Alto (credenciales expuestas). I: Medio. D: Bajo.
Evidencia:              E01_auth_v1_hash-debil.png, test ST-01.
Corrección V2:          argon2.hash() con opciones de laboratorio.
Validación:             Test ST-01 verde en v2-secure.
Riesgo residual:        Bajo (depende de la fortaleza de la contraseña).
```

Repetir para LAB-VULN-02 al LAB-VULN-07.

---

## 11. Diseño Seguro V2

- Requisitos de seguridad derivados del threat model
- Modelo de amenazas STRIDE (referencia a [`docs/threat-model.md`](docs/threat-model.md))
- Decisiones arquitectónicas: separación de capas, validación centralizada, deny-by-default
- Defensa en profundidad: headers + ORM + rate limiting + logging + manejo de errores

---

## 12. Correcciones Implementadas

Para cada LAB-VULN-XX:
- Comparación antes/después (fragmento de código)
- Explicación de por qué el control mitiga la causa raíz
- Riesgo residual que permanece

---

## 13. Implementación DevSecOps

- Workflow CI (`.github/workflows/secure-ci.yml`)
- Gates de fallo: qué condición hace fallar el pipeline
- Artefactos generados: reportes SAST, SBOM CycloneDX, resultados Trivy, reporte ZAP
- Dependabot para actualización automática de dependencias
- Gestión de secretos en CI (GitHub Secrets, sin valores en código)

---

## 14. Resultados Comparativos

| Hallazgo | V1 Resultado | V2 Resultado | Severidad inicial | Severidad residual |
|----------|-------------|-------------|-------------------|-------------------|
| LAB-VULN-01 | Contraseña crackeable en segundos | Argon2id; brute force inviable | Alta | Baja |
| LAB-VULN-02 | IDOR: 200 con id ajeno | 403 | Alta | Baja |
| LAB-VULN-03 | SQL injection exitosa | 400 / resultado vacío | Alta | Baja |
| LAB-VULN-04 | Archivo con MIME alterado aceptado | 415 | Media | Baja |
| LAB-VULN-05 | Stack trace visible | Mensaje genérico | Media | Baja |
| LAB-VULN-06 | Sin log de autenticación | Log estructurado presente | Media | Baja |

Pruebas que pasan / fallan por versión. Limitaciones del análisis.

---

## 15. Discusión

- Falsos positivos de Semgrep y ZAP observados
- Costo de usabilidad de los controles (rate limiting, validación estricta)
- Controles no implementados y justificación
- Lecciones aprendidas del proceso

---

## 16. Conclusiones

Responder cada objetivo específico (OE-01 al OE-05). **No afirmar que la aplicación es "100% segura"**.

---

## 17. Recomendaciones

1. Implementar TLS con un proxy inverso (nginx + Let's Encrypt) en entorno real.
2. Integrar almacenamiento de objetos (S3 o MinIO) para archivos en producción.
3. Añadir escaneo antivirus real (ClamAV) a los archivos subidos.
4. Establecer observabilidad: Prometheus + Grafana + alertas basadas en logs de Pino.
5. Realizar un pentest independiente antes de cualquier despliegue real.
6. Usar un gestor de secretos (HashiCorp Vault, AWS Secrets Manager) en producción.
7. Implementar MFA para el rol admin.

---

## 18. Referencias

(Usar formato APA o IEEE; incluir al menos):
- OWASP Top 10:2025. https://owasp.org/www-project-top-ten/
- OWASP ASVS 5.0.0. https://owasp.org/www-project-application-security-verification-standard/
- OWASP Threat Modeling. https://owasp.org/www-community/Threat_Modeling
- Node.js Security Best Practices. https://nodejs.org/en/docs/guides/security/
- CWE — Common Weakness Enumeration. https://cwe.mitre.org/
- Argon2 specification. RFC 9106.
- Express.js documentation. https://expressjs.com/
- Prisma documentation. https://www.prisma.io/docs/
- Semgrep documentation. https://semgrep.dev/docs/
- Trivy documentation. https://aquasecurity.github.io/trivy/

---

## 19. Anexos

- **A**: Tabla de endpoints completa
- **B**: Comandos de laboratorio (Docker, npm, scanners)
- **C**: Usuarios ficticios y credenciales de laboratorio
- **D**: Reportes exportados (Semgrep, Trivy, ZAP, SBOM)
- **E**: Matriz de trazabilidad completa (referencia a [`docs/traceability-matrix.md`](docs/traceability-matrix.md))
- **F**: Historial de commits significativos
- **G**: Capturas de pantalla (referencia a [`docs/evidence/`](docs/evidence/))

---

## Plantilla de Hallazgo

```text
ID y título:
Severidad y criterio:
Categoría OWASP / CWE / ASVS:
Componente y versión:
Descripción:
Precondiciones:
Pasos de reproducción en laboratorio:
Resultado observado:
Resultado esperado:
Causa raíz:
Impacto en confidencialidad, integridad y disponibilidad:
Evidencia (captura, test, log, commit):
Corrección V2:
Validación de la corrección:
Riesgo residual:
```
