# EvidenciaSegura — v1-insecure

> ⚠️ **ADVERTENCIA**: Esta versión contiene vulnerabilidades **deliberadas y controladas** con fines académicos. No usar en producción. Solo en laboratorio local.

---

## Credenciales de Laboratorio

| Email | Contraseña | Rol |
|-------|-----------|-----|
| student1@example.test | Student1Lab! | student |
| student2@example.test | Student2Lab! | student |
| admin@example.test | AdminLab!2024 | admin |

---

## Vulnerabilidades documentadas

| ID | Descripción | Archivo |
|----|-------------|---------|
| LAB-VULN-01 | Hash débil MD5 + sin rate limiting + sesión insegura | `src/services/auth.service.ts` |
| LAB-VULN-02 | IDOR — sin verificación de propiedad | `src/services/evidence.service.ts` |
| LAB-VULN-03 | SQL Injection en búsqueda | `src/repositories/evidence.repository.ts` |
| LAB-VULN-04 | Upload sin validación real de tipo/tamaño | `src/routes/evidence.routes.ts` |
| LAB-VULN-05 | Debug ON, stack traces, sin headers, root en Docker | `src/app.ts`, `Dockerfile` |
| LAB-VULN-06 | Sin logging de eventos de seguridad | Toda la app |
| LAB-VULN-07 | XSS almacenado en descripción (opcional) | `src/views/evidences/show.ejs` |

Ver detalles completos en [`VULNERABILITIES.md`](VULNERABILITIES.md).

---

## Rutas disponibles

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /login | Pantalla de login |
| POST | /auth/login | Autenticar |
| POST | /auth/logout | Cerrar sesión |
| GET | /evidences | Listar evidencias |
| POST | /evidences | Crear evidencia |
| GET | /evidences/:id | Ver evidencia |
| PATCH | /evidences/:id | Actualizar evidencia |
| DELETE | /evidences/:id | Eliminar evidencia |
| POST | /evidences/:id/file | Subir archivo |
| GET | /evidences/:id/file | Descargar archivo |
| GET | /admin/evidences | Panel admin |

---

## Ejecutar localmente

```bash
npm ci
npx prisma generate
npx prisma migrate dev --name init
npx ts-node prisma/seed.ts
npm run dev
```

O con Docker Compose (desde la raíz):
```bash
docker compose --profile insecure up --build
```
