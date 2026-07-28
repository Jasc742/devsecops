#!/usr/bin/env bash
# ============================================================
# EvidenciaSegura — Script de recolección de evidencias
# ============================================================
# Recolecta salida de tests y scanners para el informe.
# ============================================================

set -euo pipefail

OUTPUT_DIR="docs/evidence/collected/$(date +%Y%m%d_%H%M%S)"
mkdir -p "${OUTPUT_DIR}"

echo "📸 Recolectando evidencias en: ${OUTPUT_DIR}"

# Tests v1
echo "🧪 Ejecutando tests de v1-insecure..."
cd v1-insecure
npm test -- --json 2>/dev/null > "../${OUTPUT_DIR}/v1-test-results.json" || true
cd ..

# Tests v2
echo "🧪 Ejecutando tests de v2-secure..."
cd v2-secure
npm run test:coverage -- --json 2>/dev/null > "../${OUTPUT_DIR}/v2-test-results.json" || true
cd ..

# npm audit
echo "📦 npm audit v2..."
cd v2-secure
npm audit --json > "../${OUTPUT_DIR}/npm-audit.json" 2>/dev/null || true
cd ..

# Semgrep (requiere instalación)
if command -v semgrep &>/dev/null; then
  echo "🔬 Semgrep SAST..."
  semgrep --config=auto v1-insecure/src/ --json > "${OUTPUT_DIR}/semgrep-v1.json" 2>/dev/null || true
  semgrep --config=auto v2-secure/src/ --json > "${OUTPUT_DIR}/semgrep-v2.json" 2>/dev/null || true
fi

# Gitleaks (requiere instalación)
if command -v gitleaks &>/dev/null; then
  echo "🔑 Gitleaks..."
  gitleaks detect --source . --report-path "${OUTPUT_DIR}/gitleaks-report.json" --report-format json 2>/dev/null || true
fi

echo ""
echo "✅ Evidencias recolectadas en: ${OUTPUT_DIR}"
echo "📝 Recuerda sanitizar tokens, IPs y secretos antes de incluir en el informe."
