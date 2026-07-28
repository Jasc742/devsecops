# Registro de Riesgos — EvidenciaSegura

> **Criterio de calificación**: Los valores 1–5 son **cualitativos**. No representan mediciones científicas.
>
> - **Probabilidad**: 1 = Muy improbable en lab, 5 = Trivialmente explotable
> - **Impacto**: 1 = Despreciable, 5 = Catastrófico en el contexto del sistema
> - **Riesgo inherente** = Probabilidad × Impacto (sin controles)
> - **Riesgo residual** = Después de aplicar controles de v2-secure

---

## Matriz de Riesgos

| ID | Hallazgo | OWASP 2025 | CWE | Prob. | Impacto | Riesgo Inherente | Control Aplicado (V2) | Riesgo Residual | Responsable | Estado |
|----|----------|------------|-----|-------|---------|------------------|-----------------------|-----------------|-------------|--------|
| R-01 | Contraseñas con hash débil (MD5) | A04 Cryptographic Failures | CWE-916 | 4 | 4 | **16** | Argon2id con factor apropiado | 2 | Dev | ✓ Mitigado en V2 |
| R-02 | IDOR — acceso a evidencias ajenas | A01 Broken Access Control | CWE-639 | 5 | 4 | **20** | Verificación de propiedad en cada endpoint | 2 | Dev | ✓ Mitigado en V2 |
| R-03 | SQL Injection en búsqueda | A05 Injection | CWE-89 | 4 | 5 | **20** | Prisma ORM con consultas parametrizadas | 1 | Dev | ✓ Mitigado en V2 |
| R-04 | Carga de archivos sin validación | A06 Insecure Design | CWE-434 | 3 | 3 | **9** | Lista permitida + magic bytes + UUID + límite 5 MB | 2 | Dev | ✓ Mitigado en V2 |
| R-05 | Debug mode y stack traces expuestos | A02 Security Misconfiguration | CWE-209 | 4 | 3 | **12** | NODE_ENV=production, mensajes genéricos, correlation_id | 1 | Dev | ✓ Mitigado en V2 |
| R-06 | Sin rate limiting en login | A07 Authentication Failures | CWE-307 | 4 | 3 | **12** | express-rate-limit (10 intentos / 15 min) | 2 | Dev | ✓ Mitigado en V2 |
| R-07 | Logging insuficiente de eventos | A09 Security Logging Failures | CWE-778 | 3 | 3 | **9** | Pino estructurado con correlation_id | 2 | Dev | ✓ Mitigado en V2 |
| R-08 | Sesión sin rotación post-login | A07 Authentication Failures | CWE-384 | 3 | 4 | **12** | regenerate() al autenticar + expiration | 1 | Dev | ✓ Mitigado en V2 |
| R-09 | XSS almacenado en descripción | A03 Injection (XSS) | CWE-79 | 3 | 3 | **9** | Escape contextual EJS + CSP header | 2 | Dev | ✓ Mitigado en V2 |
| R-10 | Secretos en código fuente / vars inseguras | A02 Security Misconfiguration | CWE-798 | 2 | 5 | **10** | Variables de entorno + .env ignorado + Gitleaks en CI | 2 | Dev | ✓ Mitigado en V2 |
| R-11 | Sin headers de seguridad HTTP | A02 Security Misconfiguration | CWE-693 | 5 | 2 | **10** | Helmet.js con configuración revisada | 1 | Dev | ✓ Mitigado en V2 |
| R-12 | Sin TLS/HTTPS | A02 Security Misconfiguration | CWE-319 | N/A | N/A | **Fuera de alcance** | Documentado; requiere infraestructura real | — | Infra | 🔲 Fuera de alcance |
| R-13 | Sin antivirus en archivos subidos | A06 Insecure Design | CWE-434 | N/A | N/A | **Fuera de alcance** | Interfaz preparada en V2 para ClamAV | — | Infra | 🔲 Fuera de alcance |

---

## Leyenda de Riesgo

| Rango | Nivel | Color |
|-------|-------|-------|
| 1–5 | Bajo | 🟢 |
| 6–12 | Medio | 🟡 |
| 13–19 | Alto | 🟠 |
| 20–25 | Crítico | 🔴 |

---

## Riesgos Residuales Aceptados

Los siguientes riesgos se aceptan explícitamente en el contexto del laboratorio:

1. **Sin TLS (R-12)**: Laboratorio local sin exposición a Internet. En producción sería obligatorio.
2. **Sin antivirus (R-13)**: Fuera del alcance; archivos de demostración son inofensivos.
3. **Sin MFA**: No requerido para el alcance académico.
4. **Secretos en .env local**: Aceptable mientras no se confirmen en Git; advertido en documentación.

---

## Historial de Revisiones

| Versión | Fecha | Cambio |
|---------|-------|--------|
| 1.0 | 2024 | Versión inicial |
