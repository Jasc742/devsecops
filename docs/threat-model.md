# Modelo de Amenazas — EvidenciaSegura

> **Versión**: 1.0 | **Fecha**: 2024 | **Metodología**: STRIDE

---

## 1. Diagrama de Contexto

```mermaid
graph TB
    subgraph "Navegador (Usuario)"
        Browser["🌐 Navegador Web<br/>(student / admin)"]
    end

    subgraph "Red Local de Laboratorio (127.0.0.1)"
        subgraph "Docker: Profile insecure / secure"
            App["🖥️ Aplicación Express<br/>(Node.js + TypeScript)<br/>Puerto 3001 / 3002"]
            DB["🗄️ PostgreSQL<br/>(Red interna Docker)<br/>Puerto 5433 / 5434"]
            FileStore["📁 Almacenamiento<br/>de Archivos<br/>(Volumen Docker)"]
        end
        CI["⚙️ Pipeline CI<br/>(GitHub Actions)<br/>Solo para v2-secure"]
    end

    Browser -->|"HTTP (lab: no TLS)"| App
    App -->|"TCP / Prisma ORM"| DB
    App -->|"Sistema de archivos"| FileStore
    CI -->|"Build + Scan"| App

    style Browser fill:#4A90D9,color:#fff
    style App fill:#2ECC71,color:#fff
    style DB fill:#E67E22,color:#fff
    style FileStore fill:#9B59B6,color:#fff
    style CI fill:#1ABC9C,color:#fff
```

---

## 2. Activos

| Activo | Descripción | Clasificación |
|--------|-------------|---------------|
| Credenciales de usuario | Email + hash de contraseña en BD | Confidencial |
| Tokens/IDs de sesión | Cookies de sesión activas | Confidencial |
| Evidencias académicas | Registros de título, descripción, curso | Interno |
| Archivos adjuntos | Archivos subidos por estudiantes | Interno |
| Logs de auditoría | Registros de eventos del sistema | Interno |
| Secretos de aplicación | SESSION_SECRET, DATABASE_URL | Confidencial |
| Artefactos de build | Imagen Docker, SBOM, reportes de scan | Interno |
| Código fuente | Lógica de negocio y configuración | Interno |

---

## 3. Fronteras de Confianza

```
┌─────────────────────────────────────────────────────────────┐
│  Frontera 1: Red pública → Laboratorio local                │
│  (Solo 127.0.0.1; no expuesto a Internet)                   │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Frontera 2: HTTP → Aplicación                        │  │
│  │  (Autenticación + Autorización)                       │  │
│  │                                                       │  │
│  │  ┌─────────────────────────────────────────────────┐  │  │
│  │  │  Frontera 3: App → Base de Datos                │  │  │
│  │  │  (Red interna Docker; sin exposición directa)   │  │  │
│  │  └─────────────────────────────────────────────────┘  │  │
│  │                                                       │  │
│  │  ┌─────────────────────────────────────────────────┐  │  │
│  │  │  Frontera 4: App → Sistema de Archivos          │  │  │
│  │  │  (Volumen Docker; fuera del directorio público) │  │  │
│  │  └─────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. Actores

| Actor | Descripción | Nivel de Confianza |
|-------|-------------|-------------------|
| Estudiante (student) | Usuario autenticado con acceso a sus propias evidencias | Bajo |
| Administrador (admin) | Usuario autenticado con acceso de lectura a todos los registros | Medio |
| Atacante (lab) | Otro estudiante intentando acceder a recursos ajenos | No confiable |
| Sistema CI/CD | Pipeline de GitHub Actions para v2-secure | Medio (controlado) |

---

## 5. Casos de Abuso por STRIDE

### S — Spoofing (Suplantación de Identidad)

| ID | Amenaza | Componente | V1 | V2 |
|----|---------|------------|----|----|
| S-01 | Adivinar contraseñas por fuerza bruta sin bloqueo | `/auth/login` | ✗ Vulnerable | ✓ Rate limiting |
| S-02 | Sesión no invalidada al hacer logout | Session | ✗ Vulnerable | ✓ Destrucción de sesión |
| S-03 | Fijación de sesión (session fixation) | Session | ✗ Vulnerable | ✓ Rotación post-login |

### T — Tampering (Manipulación)

| ID | Amenaza | Componente | V1 | V2 |
|----|---------|------------|----|----|
| T-01 | IDOR: modificar evidencia de otro usuario | `PATCH /evidences/:id` | ✗ Vulnerable | ✓ Verificación de propiedad |
| T-02 | Mass assignment: campos no esperados en POST/PATCH | Controladores | ✗ Vulnerable | ✓ Validación con Zod |
| T-03 | Subir archivo con extensión/MIME alterado | `POST /evidences/:id/file` | ✗ Vulnerable | ✓ Magic bytes + lista permitida |

### R — Repudiation (Repudio)

| ID | Amenaza | Componente | V1 | V2 |
|----|---------|------------|----|----|
| R-01 | No hay log de autenticación fallida | `/auth/login` | ✗ Vulnerable | ✓ Log estructurado |
| R-02 | No hay trazabilidad de quién eliminó una evidencia | `DELETE /evidences/:id` | ✗ Vulnerable | ✓ Log con actor + recurso |

### I — Information Disclosure (Divulgación de Información)

| ID | Amenaza | Componente | V1 | V2 |
|----|---------|------------|----|----|
| I-01 | Stack trace expuesto en respuestas de error | Middleware de errores | ✗ Vulnerable | ✓ Mensajes genéricos |
| I-02 | IDOR: leer evidencia de otro usuario | `GET /evidences/:id` | ✗ Vulnerable | ✓ Verificación de propiedad |
| I-03 | SQL injection revela datos no autorizados | Repositorio de búsqueda | ✗ Vulnerable | ✓ Prisma ORM parametrizado |
| I-04 | XSS almacenado filtra cookies/tokens | Vista de descripción | ✗ Vulnerable (opcional) | ✓ Escape contextual + CSP |

### D — Denial of Service (Denegación de Servicio)

| ID | Amenaza | Componente | V1 | V2 |
|----|---------|------------|----|----|
| D-01 | Subida de archivos sin límite de tamaño | Upload handler | ✗ Vulnerable | ✓ Límite configurable (5 MB) |
| D-02 | Login bombing sin limitación | `/auth/login` | ✗ Vulnerable | ✓ Rate limiting + delay |

### E — Elevation of Privilege (Escalada de Privilegios)

| ID | Amenaza | Componente | V1 | V2 |
|----|---------|------------|----|----|
| E-01 | Estudiante accede al panel de admin | `/admin/*` | ✗ Posible si check insuficiente | ✓ Verificación de rol en servidor |
| E-02 | Manipular owner_id en petición para robar recursos | `POST /evidences` | ✗ Vulnerable | ✓ owner_id derivado de sesión |

---

## 6. Fuera de Alcance

Los siguientes controles quedan **fuera del alcance** del laboratorio:

- **TLS/HTTPS**: No implementado; documentar que en producción es obligatorio.
- **Antivirus / CLAMAV**: No implementado; interfaz preparada en v2 para futura integración.
- **SOC / SIEM**: Los logs son la base; no existe sistema de alerta centralizado.
- **Autenticación multifactor (MFA)**: No implementada.
- **Almacenamiento de objetos externo**: Solo volúmenes Docker locales.
- **Gestión de secretos externa (Vault, etc.)**: Variables de entorno únicamente.

---

## 7. Supuestos

- El laboratorio corre en una máquina del estudiante sin acceso externo.
- Los actores maliciosos son otros estudiantes con acceso al laboratorio local.
- No se modelan amenazas a nivel de red física (ARP poisoning, etc.).
- El sistema operativo host y Docker se asumen no comprometidos.
