import rateLimit from 'express-rate-limit';
import { config } from '../config';
import { auditLog } from '../logger';
import { Request, Response } from 'express';

/**
 * Rate limiter global para toda la aplicación.
 */
export const globalRateLimit = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Demasiadas solicitudes. Intente nuevamente más tarde.',
  },
});

/**
 * Rate limiter estricto para el endpoint de login.
 * Corrección de LAB-VULN-01: máximo 10 intentos cada 15 minutos.
 */
export const loginRateLimit = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.loginRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  handler: (req: Request, res: Response) => {
    auditLog({
      correlation_id: req.correlationId,
      actor: (req.body?.email as string) || 'unknown',
      action: 'RATE_LIMIT_HIT',
      resource: '/auth/login',
      result: 'DENIED',
      reason: `Rate limit exceeded: ${config.loginRateLimitMax} attempts per ${config.rateLimitWindowMs / 60000} min`,
    });
    res.status(429).render('login', {
      error: 'Demasiados intentos de inicio de sesión. Intente nuevamente más tarde.',
    });
  },
});
