import { Request, Response, NextFunction } from 'express';
import { auditLog } from '../logger';

/**
 * Middleware de autenticación v2-secure.
 * Corrección de LAB-VULN-01: session segura.
 * Corrección de LAB-VULN-06: logging de acceso denegado.
 */
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (!req.session?.user) {
    auditLog({
      correlation_id: req.correlationId,
      actor: 'anonymous',
      action: 'ACCESS_DENIED',
      resource: req.path,
      result: 'DENIED',
      reason: 'No authenticated session',
    });
    res.redirect('/login');
    return;
  }
  next();
}

/**
 * Middleware de autorización por rol.
 * Corrección de LAB-VULN-02/E-01: verificación de rol en servidor.
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.session?.user) {
    res.redirect('/login');
    return;
  }
  if (req.session.user.role !== 'admin') {
    auditLog({
      correlation_id: req.correlationId,
      actor: req.session.user.email,
      action: 'ACCESS_DENIED',
      resource: req.path,
      result: 'DENIED',
      reason: 'Insufficient role: admin required',
    });
    res.status(403).render('error', {
      message: 'Acceso denegado — se requiere rol de administrador',
      status: 403,
      correlationId: req.correlationId,
    });
    return;
  }
  auditLog({
    correlation_id: req.correlationId,
    actor: req.session.user.email,
    action: 'ADMIN_ACCESS',
    resource: req.path,
    result: 'SUCCESS',
  });
  next();
}

/**
 * Verificar que el recurso pertenece al usuario autenticado.
 * Corrección de LAB-VULN-02 (IDOR).
 */
export function checkOwnership(
  evidenceOwnerId: number,
  userId: number,
  userRole: string
): boolean {
  if (userRole === 'admin') return true;
  return evidenceOwnerId === userId;
}
