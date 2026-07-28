#!/usr/bin/env bash
# ============================================================
# EvidenciaSegura — Script de sembrado de laboratorio
# ============================================================
# Uso:
#   bash scripts/seed-lab-data.sh [insecure|secure|both]
# ============================================================

set -euo pipefail

VERSION=${1:-both}
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

echo "🌱 EvidenciaSegura — Sembrado de datos de laboratorio"
echo "   Versión: ${VERSION}"
echo "   Timestamp: ${TIMESTAMP}"
echo ""

seed_v1() {
  echo "📦 Sembrando v1-insecure..."
  docker compose --profile insecure exec -T app-insecure sh -c \
    "npx prisma migrate deploy && npx ts-node prisma/seed.ts"
  echo "✅ v1-insecure sembrado"
}

seed_v2() {
  echo "📦 Sembrando v2-secure..."
  docker compose --profile secure exec -T app-secure sh -c \
    "npx prisma migrate deploy && npx ts-node prisma/seed.ts"
  echo "✅ v2-secure sembrado"
}

case "${VERSION}" in
  insecure)
    seed_v1
    ;;
  secure)
    seed_v2
    ;;
  both)
    seed_v1
    seed_v2
    ;;
  *)
    echo "❌ Uso: bash seed-lab-data.sh [insecure|secure|both]"
    exit 1
    ;;
esac

echo ""
echo "🎓 Usuarios disponibles (solo uso de laboratorio local):"
echo "   student1@example.test / Student1Lab!"
echo "   student2@example.test / Student2Lab!"
echo "   admin@example.test    / AdminLab!2024"
