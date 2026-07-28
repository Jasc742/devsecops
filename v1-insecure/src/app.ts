import express from 'express';
import session from 'express-session';
import methodOverride from 'method-override';
import path from 'path';
import fs from 'fs';
import { config } from './config';
import { authRouter } from './routes/auth.routes';
import { evidenceRouter } from './routes/evidence.routes';
import { adminRouter } from './routes/admin.routes';

const app = express();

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

// ─── Body parsing ──────────────────────────────────────────────────────────
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ─── Method override (para PATCH/DELETE desde forms HTML) ─────────────────
app.use(methodOverride('_method'));

// ─── Sesión — LAB-VULN-01: configuración insegura intencional ─────────────
// Problemas deliberados:
// - secret débil por defecto
// - resave: true (innecesario)
// - saveUninitialized: true (expone sesiones vacías)
// - cookie sin httpOnly (permite acceso desde JS — potencia XSS)
// - cookie sin sameSite (permite CSRF)
// - sin rotación de ID post-login
app.use(
  session({
    secret: config.sessionSecret,
    resave: true,
    saveUninitialized: true,
    // LAB-VULN-01: Cookie insegura — NUNCA en producción
    cookie: {
      httpOnly: false,  // LAB-VULN-01: permite lectura desde JS
      secure: false,
      sameSite: false,  // LAB-VULN-01: sin protección CSRF
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);

// ─── Variables locales para vistas ────────────────────────────────────────
app.use((req: any, res, next) => {
  res.locals.user = req.session?.user || null;
  res.locals.labWarning = '⚠️ VERSIÓN DE LABORATORIO INSEGURA — Solo uso académico local';
  next();
});

// ─── Rutas ────────────────────────────────────────────────────────────────
app.get('/', (req: any, res) => {
  if (req.session?.user) return res.redirect('/evidences');
  return res.redirect('/login');
});

app.get('/login', (req: any, res) => {
  if (req.session?.user) return res.redirect('/evidences');
  res.render('login', { error: null });
});

app.use('/auth', authRouter);
app.use('/evidences', evidenceRouter);
app.use('/admin', adminRouter);

// ─── Error handler — LAB-VULN-05: expone stack trace en respuesta ─────────
// NUNCA hacer esto en producción
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  // LAB-VULN-05: stack trace expuesto al cliente
  console.error('Error no manejado:', err);
  res.status(err.status || 500).json({
    error: err.message,
    // LAB-VULN-05: stack trace en la respuesta HTTP — información sensible
    stack: err.stack,
    details: err,
  });
});

export default app;
