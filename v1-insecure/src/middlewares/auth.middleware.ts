import { Request, Response, NextFunction } from 'express';

// Extender el tipo de Request para incluir la sesión con usuario
declare module 'express-session' {
  interface SessionData {
    user?: {
      id: number;
      email: string;
      role: string;
    };
  }
}

/**
 * Middleware de autenticación.
 * Verifica que el usuario tenga sesión activa.
 * LAB-VULN-01: Sin verificación de CSRF, sin rotación de sesión.
 */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session?.user) {
    return res.redirect('/login');
  }
  next();
}

/**
 * Middleware de autorización por rol de administrador.
 * LAB-VULN-02: El check existe pero podría bypassearse si la sesión
 * no está correctamente validada. En V1 la sesión es insegura.
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.session?.user) {
    return res.redirect('/login');
  }
  if (req.session.user.role !== 'admin') {
    return res.status(403).render('error', {
      message: 'Acceso denegado',
      status: 403,
    });
  }
  next();
}
