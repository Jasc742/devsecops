# ============================================================
# EvidenciaSegura — Dockerfile v2-secure
# ============================================================
# Multi-stage build:
# Stage 1: builder — instala dependencias y compila TypeScript
# Stage 2: runner  — imagen mínima con usuario no-root
# ============================================================

# ── Stage 1: Build ────────────────────────────────────────
FROM node:20-alpine AS builder
RUN apk add --no-cache openssl
WORKDIR /build

COPY package*.json ./
COPY prisma ./prisma/
RUN npm ci --include=dev

COPY . .
RUN npx prisma generate
RUN npm run build && cp -r src/views dist/views && cp -r src/public dist/public

# ── Stage 2: Runtime ──────────────────────────────────────
FROM node:20-alpine AS runner
RUN apk add --no-cache openssl

# Corrección LAB-VULN-05: Usuario no-root
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /app

# Solo dependencias de producción
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copiar artefactos del stage de build
COPY --from=builder /build/dist ./dist
COPY --from=builder /build/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /build/prisma ./prisma

# Directorio de uploads con permisos correctos
RUN mkdir -p /app/uploads && chown appuser:appgroup /app/uploads

# Cambiar a usuario no-root
USER appuser

EXPOSE 3002

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD wget -qO- http://localhost:3002/ || exit 1

# Comando de inicio: migrate + start
CMD ["sh", "-c", "npx prisma migrate deploy && npm run db:seed && node dist/server.js"]
