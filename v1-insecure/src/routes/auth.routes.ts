import { Router, Request, Response } from 'express';
import { authService } from '../services/auth.service';

export const authRouter = Router();

/**
 * POST /auth/login
 * LAB-VULN-01: Sin rate limiting, sin protección CSRF, sin rotación de sesión
 * LAB-VULN-06: Sin logging de intentos
 */
authRouter.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    // LAB-VULN-01: Sin rate limiting — intentos ilimitados permitidos
    const user = await authService.login(email, password);

    if (!user) {
      // LAB-VULN-06: Sin log de intento fallido
      return res.render('login', { error: 'Credenciales incorrectas' });
    }

    // LAB-VULN-01: Sin session.regenerate() — susceptible a session fixation
    (req.session as any).user = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    // LAB-VULN-06: Sin log de login exitoso

    return res.redirect('/evidences');
  } catch (err) {
    // LAB-VULN-05: El error se propaga sin manejo — podría exponer stack trace
    throw err;
  }
});

/**
 * POST /auth/logout
 */
authRouter.post('/logout', (req: Request, res: Response) => {
  // LAB-VULN-01: Destruye la sesión pero sin invalidar el token del lado del servidor
  // En una implementación real con session store, la sesión debe eliminarse explícitamente
  req.session.destroy(() => {
    res.redirect('/login');
  });
});
