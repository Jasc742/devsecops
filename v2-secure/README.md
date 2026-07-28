# EvidenciaSegura — v2-secure

> ✅ Esta versión implementa controles de Secure SDLC / DevSecOps. Sigue siendo un **laboratorio académico** con datos ficticios.

---

## Controles de seguridad implementados

| Control | Corrección de | Implementación |
|---------|--------------|----------------|
| Argon2id | LAB-VULN-01 | `src/services/auth.service.ts` |
| Rate limiting (10/15min) | LAB-VULN-01 | `src/middlewares/rateLimiter.middleware.ts` |
| Session regenerate() | LAB-VULN-01 | `src/routes/auth.routes.ts` |
| Cookie httpOnly+sameSite | LAB-VULN-01 | `src/app.ts` |
| Verificación de propiedad | LAB-VULN-02 | `src/services/evidence.service.ts` |
| owner_id de sesión | LAB-VULN-02 | `src/routes/evidence.routes.ts` |
| Prisma ORM parametrizado | LAB-VULN-03 | `src/repositories/evidence.repository.ts` |
| Validación tipo+magic bytes | LAB-VULN-04 | `src/routes/evidence.routes.ts` |
| UUID para archivos | LAB-VULN-04 | `src/routes/evidence.routes.ts` |
| Helmet headers | LAB-VULN-05 | `src/app.ts` |
| Mensajes genéricos + correlation_id | LAB-VULN-05 | `src/app.ts` |
| Pino logging estructurado | LAB-VULN-06 | `src/logger.ts` |
| EJS escape automático | LAB-VULN-07 | `src/views/evidences/show.ejs` |
| Usuario no-root en Docker | LAB-VULN-05 | `Dockerfile` |
| Config validada con Zod | LAB-VULN-05 | `src/config.ts` |

---

## Credenciales de laboratorio

| Email | Contraseña | Rol |
|-------|-----------|-----|
| student1@example.test | Student1Lab! | student |
| student2@example.test | Student2Lab! | student |
| admin@example.test | AdminLab!2024 | admin |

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
docker compose --profile secure up --build
```

## Ejecutar tests

```bash
npm test             # Todos los tests
npm run test:coverage # Con cobertura
```
