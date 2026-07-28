import { z } from 'zod';

/**
 * Configuración tipada y validada al iniciar.
 * Corrección de LAB-VULN-05: sin secretos débiles por defecto,
 * validación explícita de variables requeridas.
 */
const configSchema = z.object({
  port: z.coerce.number().int().min(1024).max(65535).default(3002),
  nodeEnv: z.enum(['development', 'production', 'test']).default('production'),
  sessionSecret: z.string().min(32, 'SESSION_SECRET debe tener al menos 32 caracteres'),
  databaseUrl: z.string().url('DATABASE_URL debe ser una URL válida'),
  uploadDir: z.string().default('./uploads'),
  maxFileSizeMb: z.coerce.number().min(1).max(50).default(5),
  rateLimitWindowMs: z.coerce.number().default(15 * 60 * 1000),
  rateLimitMax: z.coerce.number().default(100),
  loginRateLimitMax: z.coerce.number().default(10),
});

function loadConfig() {
  const parsed = configSchema.safeParse({
    port: process.env.PORT,
    nodeEnv: process.env.NODE_ENV,
    sessionSecret: process.env.SESSION_SECRET,
    databaseUrl: process.env.DATABASE_URL,
    uploadDir: process.env.UPLOAD_DIR,
    maxFileSizeMb: process.env.MAX_FILE_SIZE_MB,
    rateLimitWindowMs: process.env.RATE_LIMIT_WINDOW_MS,
    rateLimitMax: process.env.RATE_LIMIT_MAX,
    loginRateLimitMax: process.env.LOGIN_RATE_LIMIT_MAX,
  });

  if (!parsed.success) {
    console.error('❌ Error de configuración al iniciar:');
    parsed.error.errors.forEach(e => console.error(`  - ${e.path.join('.')}: ${e.message}`));
    process.exit(1);
  }

  return parsed.data;
}

export const config = loadConfig();
export type Config = typeof config;
