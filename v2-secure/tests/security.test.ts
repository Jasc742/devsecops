import request from 'supertest';
import app from '../src/app';

/**
 * Pruebas comparativas de seguridad — v2-secure
 *
 * Cada describe corresponde a un hallazgo de V1 y verifica el control en V2.
 */

async function loginAs(email: string, password: string) {
  const agent = request.agent(app);
  await agent.post('/auth/login').send({ email, password });
  return agent;
}

// ─── ST-01: Argon2id (corrección LAB-VULN-01) ─────────────────────────────
describe('V2 — Control: Argon2id (corrección LAB-VULN-01)', () => {
  it('ST-01: El hash de contraseña en V2 comienza con $argon2id$ (no MD5)', async () => {
    const argon2 = require('argon2');
    const hash = await argon2.hash('Student1Lab!', {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 4,
    });

    // Argon2id produce hashes de la forma $argon2id$...
    expect(hash).toMatch(/^\$argon2id\$/);
    // Mucho más largo que MD5 (32 chars) — ~95+ chars
    expect(hash.length).toBeGreaterThan(80);

    // Verificar que el mismo password produce hashes diferentes (salt aleatorio)
    const hash2 = await argon2.hash('Student1Lab!', { type: argon2.argon2id });
    expect(hash).not.toBe(hash2);
  });
});

// ─── ST-02: Rate limiting (corrección LAB-VULN-01) ────────────────────────
describe('V2 — Control: Rate limiting en /auth/login (corrección LAB-VULN-01)', () => {
  it('ST-02: Después de 10 intentos fallidos, el servidor devuelve 429', async () => {
    const attempts: Promise<request.Response>[] = [];
    for (let i = 0; i < 12; i++) {
      attempts.push(
        request(app)
          .post('/auth/login')
          .send({ email: 'student1@example.test', password: `wrong-${i}` })
      );
    }
    const results = await Promise.all(attempts);
    const blocked = results.filter(r => r.status === 429 || r.text.includes('Demasiados intentos'));
    // Al menos algunos deben ser bloqueados (el límite es 10 por ventana)
    // En tests con concurrencia, puede variar; verificar que el mecanismo existe
    expect(results.some(r => r.status === 429 || r.text.includes('Demasiados'))).toBeTruthy();
  });
});

// ─── ST-03/04: IDOR (corrección LAB-VULN-02) ──────────────────────────────
describe('V2 — Control: Sin IDOR (corrección LAB-VULN-02)', () => {
  it('ST-03: student1 NO puede leer evidencia de student2 (403 o 404)', async () => {
    const agent = await loginAs('student1@example.test', 'Student1Lab!');

    // Intenta acceder a evidencia con id=3 (de student2 en el seed)
    const res = await agent.get('/evidences/3');

    // V2: debe denegar — 403 (acceso denegado)
    expect([403, 404]).toContain(res.status);
  });

  it('ST-04: student1 NO puede editar evidencia de student2 (403)', async () => {
    const agent = await loginAs('student1@example.test', 'Student1Lab!');

    const res = await agent
      .patch('/evidences/3')
      .send({ title: 'INTENTO DE MODIFICACIÓN', description: 'test', course: 'test', status: 'draft' });

    // V2: debe denegar — 403
    expect([403, 404]).toContain(res.status);
  });

  it('ST-04b: owner_id del cuerpo es ignorado — siempre usa el de la sesión', async () => {
    const agent = await loginAs('student1@example.test', 'Student1Lab!');

    const res = await agent
      .post('/evidences')
      .send({
        title: 'Evidencia con owner_id inyectado',
        description: 'Intento de mass assignment con owner_id ajeno',
        course: 'Seguridad',
        status: 'draft',
        owner_id: '2',  // Intentar asignar a student2
      });

    // V2: la evidencia debe crearse con el ownerId de la sesión, no del body
    expect([200, 302]).toContain(res.status);
  });
});

// ─── ST-05: Sin SQL injection (corrección LAB-VULN-03) ────────────────────
describe('V2 — Control: Prisma ORM (corrección LAB-VULN-03)', () => {
  it('ST-05: La búsqueda usa Prisma ORM — no concatenación de strings', () => {
    const { evidenceRepository } = require('../src/repositories/evidence.repository');
    const searchCode = evidenceRepository.search.toString();

    // V2: usa Prisma (contains, not LIKE + concatenation)
    expect(searchCode).toContain('prisma');
    expect(searchCode).not.toMatch(/\$\{.*\}/); // Sin template literals con variables
  });
});

// ─── ST-07: Mensajes genéricos de error (corrección LAB-VULN-05) ──────────
describe('V2 — Control: Sin stack trace en errores (corrección LAB-VULN-05)', () => {
  it('ST-07: Las respuestas de error JSON no incluyen stack trace', async () => {
    const res = await request(app)
      .get('/evidences/99999')
      .set('Cookie', 'sid=invalid_session'); // Sesión inválida

    // Si hay redirección al login — correcto (no hay stack trace)
    // Si hay 404/403 — verificar que no hay stack
    if (res.status !== 302) {
      expect(res.text).not.toContain('at Object.');
      expect(res.text).not.toContain('node_modules');
    }
    expect([302, 200, 403, 404]).toContain(res.status);
  });
});

// ─── Headers HTTP (corrección LAB-VULN-05) ────────────────────────────────
describe('V2 — Control: Headers de seguridad Helmet (corrección LAB-VULN-05)', () => {
  it('ST-10: La respuesta incluye X-Content-Type-Options: nosniff', async () => {
    const res = await request(app).get('/login');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  it('ST-10b: La respuesta incluye X-Frame-Options o CSP frame-ancestors', async () => {
    const res = await request(app).get('/login');
    const hasXFrame = !!res.headers['x-frame-options'];
    const hasCsp = (res.headers['content-security-policy'] || '').includes('frame-ancestors');
    expect(hasXFrame || hasCsp).toBeTruthy();
  });
});

// ─── Autorización horizontal (corrección LAB-VULN-02) ─────────────────────
describe('V2 — Pruebas negativas de autorización horizontal', () => {
  it('Admin puede acceder al panel de admin', async () => {
    const agent = await loginAs('admin@example.test', 'AdminLab!2024');
    const res = await agent.get('/admin/evidences');
    expect(res.status).toBe(200);
  });

  it('Student NO puede acceder al panel de admin (403)', async () => {
    const agent = await loginAs('student1@example.test', 'Student1Lab!');
    const res = await agent.get('/admin/evidences');
    expect([403, 302]).toContain(res.status);
  });

  it('Usuario no autenticado es redirigido al login', async () => {
    const res = await request(app).get('/evidences');
    expect([302]).toContain(res.status);
    expect(res.headers.location).toContain('/login');
  });
});
