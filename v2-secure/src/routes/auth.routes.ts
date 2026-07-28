import { Router, Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { loginRateLimit } from '../middlewares/rateLimiter.middleware';
import { loginSchema } from '../validators/evidence.validator';
import { auditLog } from '../logger';

export const authRouter = Router();

/**
 * POST /auth/login
 * Correcciones:
 * - LAB-VULN-01: Rate limiting, Argon2id (en service), session.regenerate()
 * - LAB-VULN-06: Logging de intentos
 */
authRouter.post('/login', loginRateLimit, async (req: Request, res: Response, next: NextFunction) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    // Mensaje genérico — no revelar qué campo falló (anti-enumeration)
    return res.render('login', { error: 'Credenciales incorrectas' });
  }

  const { email, password } = parsed.data;

  try {
    const user = await authService.login(email, password, req.correlationId);

    if (!user) {
      // Mismo mensaje para usuario no encontrado y contraseña incorrecta
      return res.render('login', { error: 'Credenciales incorrectas' });
    }

    // Corrección LAB-VULN-01: Regenerar ID de sesión tras autenticación
    req.session.regenerate((err) => {
      if (err) return next(err);

      req.session.user = {
        id: user.id,
        email: user.email,
        role: user.role,
      };

      req.session.save((err2) => {
        if (err2) return next(err2);
        res.redirect('/evidences');
      });
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /auth/logout
 * Corrección LAB-VULN-01: destrucción de sesión + invalidación de cookie.
 */
authRouter.post('/logout', (req: Request, res: Response, next: NextFunction) => {
  const actor = req.session?.user?.email || 'anonymous';

  auditLog({
    correlation_id: req.correlationId,
    actor,
    action: 'LOGOUT',
    result: 'SUCCESS',
  });

  req.session.destroy((err) => {
    if (err) return next(err);
    // Limpiar cookie del cliente
    res.clearCookie('sid');
    res.redirect('/login');
  });
});
