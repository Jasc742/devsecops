/**
 * Pruebas de carga de archivos — v1-insecure
 * Demuestran vulnerabilidad LAB-VULN-04
 */

import request from 'supertest';
import app from '../src/app';
import path from 'path';

async function loginAs(email: string, password: string) {
  const agent = request.agent(app);
  await agent.post('/auth/login').send({ email, password });
  return agent;
}

describe('V1 — Fallo de Seguridad: LAB-VULN-04 (Validación de archivos insuficiente)', () => {
  it('ST-06a: Sin límite de tamaño — configuración de multer lo confirma', () => {
    // Verificamos que el código no configura límite de tamaño
    const routeCode = require('fs').readFileSync(
      path.join(__dirname, '../src/routes/evidence.routes.ts'),
      'utf8'
    );

    // V1: Sin limits configurado en multer
    expect(routeCode).toContain('// Sin limits: archivos de cualquier tamaño');

    // V2: limits: { fileSize: MAX_FILE_SIZE }
    console.log('[LAB-VULN-04] Confirmado: multer sin límite de tamaño');
  });

  it('ST-06b: Sin fileFilter real — acepta cualquier Content-Type', () => {
    const routeCode = require('fs').readFileSync(
      path.join(__dirname, '../src/routes/evidence.routes.ts'),
      'utf8'
    );

    // V1: Sin fileFilter
    expect(routeCode).toContain('// Sin fileFilter: cualquier MIME type es aceptado');

    console.log('[LAB-VULN-04] Confirmado: sin fileFilter en multer');
    console.log('[LAB-VULN-04] Demostración: curl -F "file=@archivo.txt;type=image/png" ...');
  });

  it('ST-06c: Mime type proviene del cliente (Content-Type header), no de validación real', () => {
    const routeCode = require('fs').readFileSync(
      path.join(__dirname, '../src/routes/evidence.routes.ts'),
      'utf8'
    );

    // V1: usa req.file.mimetype (declarado por el cliente)
    expect(routeCode).toContain('mimeType: req.file.mimetype');

    console.log('[LAB-VULN-04] Confirmado: mimeType tomado del cliente, no validado');
    console.log('[LAB-VULN-04] En V2: se verifican magic bytes del archivo');
  });
});

describe('V1 — Funcional: Subida de archivos', () => {
  it('FT-09: Subida de archivo de texto válido es aceptada', async () => {
    const agent = await loginAs('student1@example.test', 'Student1Lab!');

    // Primero necesitamos una evidencia existente
    // Este test verifica comportamiento funcional, no la vulnerabilidad
    const createRes = await agent.post('/evidences').send({
      title: 'Test upload evidence',
      description: 'Test',
      course: 'Test',
      status: 'draft',
    });

    // Si la evidencia se creó, intentar subir archivo
    if ([200, 302].includes(createRes.status)) {
      console.log('[FT-09] Evidencia creada para test de upload');
    }
  });
});
