// LAB-VULN-05: NODE_ENV=development expuesto, sin validación de configuración
// En producción real, todas las variables deben ser validadas al inicio

export const config = {
  port: parseInt(process.env.PORT || '3001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  // LAB-VULN-05: Secret débil por defecto — intencional para demostración
  sessionSecret: process.env.SESSION_SECRET || 'lab-insecure-secret-do-not-use-in-prod',
  databaseUrl: process.env.DATABASE_URL || '',
  uploadDir: process.env.UPLOAD_DIR || './uploads',
};
