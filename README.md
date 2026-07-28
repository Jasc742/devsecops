# EvidenciaSegura — Gestor Académico de Evidencias

> ⚠️ **ADVERTENCIA DE LABORATORIO**: Este repositorio contiene vulnerabilidades **deliberadas y controladas** en `v1-insecure` con fines académicos. Nunca exponer en Internet. Usar exclusivamente en entornos locales aislados. Todos los datos son ficticios.

Proyecto comparativo de **Seguridad de Aplicaciones y DevSecOps** que implementa la misma aplicación en dos versiones:

| Versión | Descripción |
|---------|-------------|
| `v1-insecure` | Funcional, deliberadamente insegura, sin proceso DevSecOps |
| `v2-secure` | Misma funcionalidad, corregida con Secure SDLC / DevSecOps |

---

## Requisitos

- [Docker](https://docs.docker.com/get-docker/) >= 24
- [Docker Compose](https://docs.docker.com/compose/) >= 2.20
- (Opcional para desarrollo local) Node.js >= 20 LTS

---

## Inicio rápido

```bash
# 1. Copiar variables de entorno
cp .env.example .env

# 2. Levantar la versión INSEGURA (solo localhost:3001)
docker compose --profile insecure up --build

# 3. O levantar la versión SEGURA (solo localhost:3002)
docker compose --profile secure up --build

# 4. Restablecer y resembrar la base de datos
docker compose --profile insecure exec app-insecure npm run db:reset
docker compose --profile secure   exec app-secure  npm run db:reset
```

> ⚠️ La versión insegura escucha **solo en 127.0.0.1:3001**. No modificar el binding a 0.0.0.0.

---

## Arquitectura resumida

```
┌─────────────────────────────────────────────────────┐
│                    Docker Compose                     │
│                                                       │
│  Profile: insecure          Profile: secure           │
│  ┌─────────────────┐       ┌─────────────────┐        │
│  │  app-insecure   │       │   app-secure    │        │
│  │  Node/Express   │       │  Node/Express   │        │
│  │  :3001          │       │  :3002          │        │
│  └────────┬────────┘       └────────┬────────┘        │
│           │                        │                  │
│  ┌────────▼────────┐       ┌────────▼────────┐        │
│  │   db-insecure   │       │   db-secure     │        │
│  │   PostgreSQL    │       │  PostgreSQL     │        │
│  │   :5433         │       │  :5434          │        │
│  └─────────────────┘       └─────────────────┘        │
└─────────────────────────────────────────────────────┘
```

Documentación de arquitectura detallada: [`docs/architecture/`](docs/architecture/)

---

## Puertos locales

| Servicio | Puerto | Perfil |
|----------|--------|--------|
| app-insecure | 127.0.0.1:3001 | insecure |
| db-insecure | 127.0.0.1:5433 | insecure |
| app-secure | 127.0.0.1:3002 | secure |
| db-secure | 127.0.0.1:5434 | secure |

---

## Ejecutar tests

```bash
# Tests de v1-insecure (demuestran fallos)
cd v1-insecure && npm ci && npm test

# Tests de v2-secure (demuestran controles)
cd v2-secure && npm ci && npm test

# Tests de seguridad comparativos (requiere ambas apps corriendo)
cd v2-secure && npm run test:security
```

---

## Ejecutar scanners localmente

```bash
# SAST — Semgrep
semgrep --config=auto v1-insecure/src/
semgrep --config=auto v2-secure/src/

# SCA — npm audit
cd v1-insecure && npm audit
cd v2-secure   && npm audit

# Secretos — Gitleaks
gitleaks detect --source . --verbose

# Imagen — Trivy
trivy image evidenciasegura-insecure:latest
trivy image evidenciasegura-secure:latest

# SBOM — CycloneDX
cd v2-secure && npx @cyclonedx/cyclonedx-npm --output-file sbom.json
```

---

## Cómo recolectar evidencias

Ver [`scripts/collect-evidence.sh`](scripts/collect-evidence.sh) y la convención de nombres en [`docs/evidence/README.md`](docs/evidence/README.md).

---

## Tabla comparativa de controles

| Control | v1-insecure | v2-secure | OWASP Top 10:2025 |
|---------|-------------|-----------|-------------------|
| Hash de contraseñas | MD5 (débil) | Argon2id | A04 |
| Control de acceso | owner_id del cliente | Derivado de sesión | A01 |
| Consultas SQL | Concatenación | Prisma ORM parametrizado | A05 |
| Validación de archivos | Solo extensión cliente | Extensión + MIME + magic bytes | A06 |
| Headers de seguridad | Ausentes | Helmet completo | A02 |
| Logging de eventos | Ausente | Pino estructurado | A09 |
| Manejo de errores | Stack traces expuestos | Mensajes genéricos + correlation_id | A10 |
| Rate limiting | Ausente | express-rate-limit en /auth/login | A07 |

---

## Usuarios ficticios de laboratorio

> Estas credenciales son **exclusivamente para laboratorio local**. No reutilizar fuera del proyecto.

| Email | Contraseña (lab) | Rol |
|-------|-----------------|-----|
| student1@example.test | Student1Lab! | student |
| student2@example.test | Student2Lab! | student |
| admin@example.test | AdminLab!2024 | admin |

---

## Documentación adicional

- [`docs/threat-model.md`](docs/threat-model.md) — Modelo de amenazas STRIDE
- [`docs/risk-register.md`](docs/risk-register.md) — Registro de riesgos
- [`docs/traceability-matrix.md`](docs/traceability-matrix.md) — Matriz de trazabilidad
- [`docs/test-plan.md`](docs/test-plan.md) — Plan de pruebas
- [`docs/report-outline.md`](docs/report-outline.md) — Esquema del informe técnico
- [`v1-insecure/VULNERABILITIES.md`](v1-insecure/VULNERABILITIES.md) — Detalle de vulnerabilidades
- [`SECURITY.md`](SECURITY.md) — Política de seguridad académica

---

## Tags de Git

```bash
git tag v1.0-insecure  # Al completar v1
git tag v2.0-secure    # Al completar v2
```

---

## Licencia

MIT — Ver [`LICENSE`](LICENSE)
