import express, { Request, Response, NextFunction } from 'express';
import session from 'express-session';
import methodOverride from 'method-override';
import helmet from 'helmet';
import path from 'path';
import fs from 'fs';
import { config } from './config';
import { logger, generateCorrelationId } from './logger';
import { authRouter } from './routes/auth.routes';
import { evidenceRouter } from './routes/evidence.routes';
import { adminRouter } from './routes/admin.routes';

// Extender Request con correlation_id y session
declare module 'express-serve-static-core' {
  interface Request {
    correlationId: string;
  }
}

declare module 'express-session' {
  interface SessionData {
    user?: {
      id: number;
      email: string;
      role: string;
    };
  }
}

const app = express();

// ─── Correlation ID ───────────────────────────────────────────────────────
app.use((req: Request, res: Response, next: NextFunction) => {
  req.correlationId = generateCorrelationId();
  res.setHeader('X-Correlation-ID', req.correlationId);
  next();
});

// ─── Helmet — corrección de LAB-VULN-05 ──────────────────────────────────
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:'],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
      },
    },
    hsts: { maxAge: 31536000, includeSubDomains: true },
    noSniff: true,
    xssFilter: true,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  })
);

// ─── Configuración de vistas y estáticos ──────────────────────────────────
const viewsPath = fs.existsSync(path.join(__dirname, 'views'))
  ? path.join(__dirname, 'views')
  : path.join(__dirname, '../src/views');

const publicPath = fs.existsSync(path.join(__dirname, 'public'))
  ? path.join(__dirname, 'public')
  : path.join(__dirname, '../src/public');

app.set('view engine', 'ejs');
app.set('views', viewsPath);
app.use(express.static(publicPath));

// ─── Body parsing con límites ─────────────────────────────────────────────
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(express.json({ limit: '10kb' }));

// ─── Method override ──────────────────────────────────────────────────────
app.use(methodOverride('_method'));

// ─── Sesión segura — corrección de LAB-VULN-01 ───────────────────────────
app.use(
  session({
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,       // Corrección LAB-VULN-01: no accesible desde JS
      secure: config.nodeEnv === 'production',
      sameSite: 'lax',      // Corrección LAB-VULN-01: protección CSRF básica
      maxAge: 2 * 60 * 60 * 1000, // 2 horas
    },
    name: 'sid',            // Nombre genérico — no revela tecnología
  })
);

// ─── Variables locales para vistas ────────────────────────────────────────
app.use((req: Request, res: Response, next: NextFunction) => {
  res.locals.user = req.session?.user || null;
  res.locals.correlationId = req.correlationId;
  res.locals.labWarning = '✅ VERSIÓN SEGURA v2 — Controles DevSecOps activos';
  next();
});

// ─── Rutas ────────────────────────────────────────────────────────────────
app.get('/', (req: Request, res: Response) => {
  if (req.session?.user) return res.redirect('/evidences');
  return res.redirect('/login');
});

app.get('/login', (req: Request, res: Response) => {
  if (req.session?.user) return res.redirect('/evidences');
  res.render('login', { error: null });
});

app.use('/auth', authRouter);
app.use('/evidences', evidenceRouter);
app.use('/admin', adminRouter);

// ─── Error handler seguro — corrección de LAB-VULN-05 ────────────────────
// Mensaje genérico al cliente; detalles solo en logs
app.use((err: Error & { status?: number }, req: Request, res: Response, next: NextFunction) => {
  const status = (err as any).status || 500;

  // Log completo con detalles (solo en servidor)
  logger.error({
    correlation_id: req.correlationId,
    actor: req.session?.user?.email || 'anonymous',
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  }, 'Unhandled error');

  // Respuesta genérica al cliente — SIN stack trace
  if (req.accepts('html')) {
    return res.status(status).render('error', {
      message: status < 500 ? err.message : 'Ocurrió un error inesperado',
      status,
      correlationId: req.correlationId,
    });
  }

  res.status(status).json({
    error: status < 500 ? err.message : 'Internal Server Error',
    correlation_id: req.correlationId,
    // NO incluir stack, NO incluir details
  });
});

export default app;
