# ============================================================
# EvidenciaSegura — Dockerfile v1-insecure
# ============================================================
# ⚠️  VERSIÓN DELIBERADAMENTE INSEGURA para demostración académica.
#     NO usar en producción.
#
# LAB-VULN-05 (documentado): corre como root, imagen no minimal,
# NODE_ENV=development.
# En V2 se corrige con usuario no-root y multi-stage seguro.
# ============================================================

FROM node:20-alpine

# Instalar openssl para compatibilidad con Prisma en Alpine
RUN apk add --no-cache openssl

# LAB-VULN-05: Usuario root (intencional para comparar con V2)
# En V2: RUN addgroup -S appgroup && adduser -S appuser -G appgroup
WORKDIR /app

# Copiar manifiestos primero (layer cache)
COPY package*.json ./
COPY prisma ./prisma/

# Instalar dependencias
RUN npm ci

# Generar cliente Prisma
RUN npx prisma generate

# Copiar código fuente
COPY . .

# Compilar TypeScript
RUN npm run build && cp -r src/views dist/views && cp -r src/public dist/public

# Directorio de uploads
RUN mkdir -p /app/uploads

# LAB-VULN-05: Sin HEALTHCHECK robusto ni usuario no-root
EXPOSE 3001

# Script de inicio: migrate + seed + start
CMD ["sh", "-c", "npx prisma migrate deploy && node -e \"require('./dist/server.js')\" || node dist/server.js"]
