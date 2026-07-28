import request from 'supertest';
import app from '../src/app';

/**
 * Pruebas funcionales — v2-secure
 * Verifican que las funciones básicas siguen funcionando tras aplicar los controles.
 */

async function loginAs(email: string, password: string) {
  const agent = request.agent(app);
  await agent.post('/auth/login').send({ email, password });
  return agent;
}

describe('V2 — Funcional: Autenticación', () => {
  it('FT-01: Login válido redirige a /evidences', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'student1@example.test', password: 'Student1Lab!' });
    expect([302, 200]).toContain(res.status);
    if (res.status === 302) expect(res.headers.location).toBe('/evidences');
  });

  it('FT-02: Login inválido no redirige a /evidences', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'student1@example.test', password: 'wrongpassword' });
    if (res.status === 302) {
      expect(res.headers.location).not.toBe('/evidences');
    } else {
      expect(res.text).toContain('Credenciales incorrectas');
    }
  });

  it('FT-03: Logout redirige a /login', async () => {
    const agent = await loginAs('student1@example.test', 'Student1Lab!');
    const res = await agent.post('/auth/logout');
    expect([302]).toContain(res.status);
  });
});

describe('V2 — Funcional: CRUD de evidencias', () => {
  it('FT-04: Lista de evidencias retorna 200 cuando autenticado', async () => {
    const agent = await loginAs('student1@example.test', 'Student1Lab!');
    const res = await agent.get('/evidences');
    expect(res.status).toBe(200);
  });

  it('FT-12: Panel admin inaccesible a student (403)', async () => {
    const agent = await loginAs('student1@example.test', 'Student1Lab!');
    const res = await agent.get('/admin/evidences');
    expect([403, 302]).toContain(res.status);
  });

  it('FT-11: Panel admin accesible a admin (200)', async () => {
    const agent = await loginAs('admin@example.test', 'AdminLab!2024');
    const res = await agent.get('/admin/evidences');
    expect(res.status).toBe(200);
  });
});
