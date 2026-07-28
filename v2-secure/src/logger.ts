import pino from 'pino';
import { randomUUID } from 'crypto';
import { config } from './config';

/**
 * Logger estructurado con Pino.
 * Corrección de LAB-VULN-06: logging estructurado de eventos de seguridad.
 *
 * Campos estándar por evento:
 * - correlation_id: identificador único de la solicitud
 * - actor: email o id del usuario que ejecuta la acción
 * - action: operación realizada (LOGIN_SUCCESS, EVIDENCE_READ, etc.)
 * - resource: recurso afectado
 * - result: SUCCESS | DENIED | ERROR
 * - reason: motivo (solo para DENIED/ERROR, sin datos sensibles)
 */
export const logger = pino({
  level: config.nodeEnv === 'production' ? 'info' : 'debug',
  // En producción: JSON estructurado
  // En desarrollo: pretty print
  transport: config.nodeEnv !== 'production'
    ? { target: 'pino-pretty', options: { colorize: true } }
    : undefined,
  redact: {
    // Redactar campos sensibles automáticamente
    paths: ['*.password', '*.token', '*.secret', '*.cookie', '*.authorization'],
    censor: '[REDACTED]',
  },
  base: {
    service: 'evidenciasegura-v2',
    env: config.nodeEnv,
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});

export function generateCorrelationId(): string {
  return randomUUID();
}

// Acciones de auditoría tipadas
export type AuditAction =
  | 'LOGIN_SUCCESS'
  | 'LOGIN_FAILED'
  | 'LOGOUT'
  | 'ACCESS_DENIED'
  | 'EVIDENCE_LIST'
  | 'EVIDENCE_READ'
  | 'EVIDENCE_CREATE'
  | 'EVIDENCE_UPDATE'
  | 'EVIDENCE_DELETE'
  | 'FILE_UPLOAD'
  | 'FILE_DOWNLOAD'
  | 'FILE_REJECTED'
  | 'ADMIN_ACCESS'
  | 'RATE_LIMIT_HIT';

export interface AuditEvent {
  correlation_id: string;
  actor: string;
  action: AuditAction;
  resource?: string;
  result: 'SUCCESS' | 'DENIED' | 'ERROR';
  reason?: string;
}

export function auditLog(event: AuditEvent): void {
  logger.info({ audit: true, ...event }, `${event.action} by ${event.actor} → ${event.result}`);
}
