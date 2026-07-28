import request from 'supertest';
import app from '../src/app';

/**
 * Pruebas de IDOR — v1-insecure
 * Demuestran vulnerabilidades LAB-VULN-02
 *
 * NOTA: Estas pruebas requieren la base de datos sembrada con datos ficticios.
 * Usuarios de lab: student1 (id=1), student2 (id=2)
 */

// Helper para obtener sesión autenticada
async function loginAs(email: string, password: string) {
  const agent = request.agent(app);
  await agent.post('/auth/login').send({ email, password });
  return agent;
}

describe('V1 — Fallo de Seguridad: LAB-VULN-02 (IDOR)', () => {
  /**
   * ST-03: student1 puede leer evidencia de student2 directamente por ID.
   * En V1 no se verifica la propiedad del recurso.
   * En V2 esto devolvería 403.
   */
  it('ST-03: student1 puede leer evidencia de student2 (IDOR lectura)', async () => {
    const agent = await loginAs('student1@example.test', 'Student1Lab!');

    // Intenta acceder a evidencia con id=3 (creada para student2 en el seed)
    const res = await agent.get('/evidences/3');

    // V1: permite el acceso (200) sin verificar propiedad
    // Resultado esperado en V1: 200 OK (fallo de seguridad demostrado)
    // Resultado esperado en V2: 403 Forbidden
    expect([200, 302]).toContain(res.status);

    if (res.status === 200) {
      // Si devuelve 200, demuestra que IDOR es exitoso en V1
      console.log('[LAB-VULN-02] IDOR exitoso: student1 leyó evidencia de student2');
    }
  });

  /**
   * ST-04: student1 puede modificar evidencia de student2 (IDOR modificación).
   */
  it('ST-04: student1 puede editar evidencia de student2 (IDOR modificación)', async () => {
    const agent = await loginAs('student1@example.test', 'Student1Lab!');

    // Intenta modificar evidencia con id=3 (de student2)
    const res = await agent
      .patch('/evidences/3')
      .send({ title: 'MODIFICADO POR STUDENT1 - LAB-VULN-02', description: 'test', course: 'test', status: 'draft' });

    // V1: no verifica propiedad — permite la modificación
    // V2: devolvería 403
    expect(res.status).not.toBe(403);
    console.log(`[LAB-VULN-02] PATCH /evidences/3 desde student1: status=${res.status}`);
  });

  /**
   * El owner_id del cliente es aceptado por el servidor.
   * Un estudiante puede asignarse una evidencia ajena o crear con otro ownerId.
   */
  it('ST-04b: owner_id enviado por cliente es aceptado (mass assignment IDOR)', async () => {
    const agent = await loginAs('student1@example.test', 'Student1Lab!');

    // student1 crea una evidencia con ownerId = 2 (student2)
    const res = await agent
      .post('/evidences')
      .send({
        title: 'Evidencia con owner ajeno',
        description: 'test de LAB-VULN-02',
        course: 'Seguridad',
        status: 'draft',
        owner_id: '2',  // LAB-VULN-02: asignar a student2
      });

    // V1: acepta el owner_id del cliente
    expect([200, 302]).toContain(res.status);
    console.log(`[LAB-VULN-02] POST /evidences con owner_id=2: status=${res.status}`);
  });
});
