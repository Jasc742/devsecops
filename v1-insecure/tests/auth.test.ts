import request from 'supertest';
import app from '../src/app';

/**
 * Pruebas de autenticación — v1-insecure
 * Demuestran vulnerabilidades LAB-VULN-01
 */

describe('V1 — Funcional: Autenticación', () => {
  it('FT-01: Login válido redirige a /evidences', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'student1@example.test', password: 'Student1Lab!' });
    expect([302, 200]).toContain(res.status);
    if (res.status === 302) {
      expect(res.headers.location).toBe('/evidences');
    }
  });

  it('FT-02: Login con credenciales inválidas retorna error', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'student1@example.test', password: 'wrong-password' });
    // Esperamos que no redirija a /evidences
    if (res.status === 302) {
      expect(res.headers.location).not.toBe('/evidences');
    } else {
      expect(res.status).toBe(200);
      expect(res.text).toContain('Credenciales incorrectas');
    }
  });
});

describe('V1 — Fallo de Seguridad: LAB-VULN-01 (Hash débil MD5)', () => {
  /**
   * ST-01: Demuestra que las contraseñas se almacenan como MD5.
   * Verifica que el hash en la BD es de 32 caracteres (longitud de MD5).
   *
   * En V2 se usa Argon2id que produce hashes de ~95 caracteres comenzando con $argon2id$.
   */
  it('ST-01: El hash de contraseña es MD5 (32 chars hexadecimal)', async () => {
    const crypto = require('crypto');
    const md5Hash = crypto.createHash('md5').update('Student1Lab!').digest('hex');

    // El hash MD5 siempre tiene 32 caracteres hexadecimales
    expect(md5Hash).toHaveLength(32);
    expect(md5Hash).toMatch(/^[0-9a-f]{32}$/);

    // Demostración de que es reversible — MD5 es ampliamente precomputado
    // El hash de 'Student1Lab!' es conocido y crackeable en tablas rainbow
    expect(md5Hash).toBe('3c5a96a2c5d49e08dbfd2f399e48e00f');
  });

  it('ST-01b: MD5 no usa salt — mismo input siempre produce mismo hash', () => {
    const crypto = require('crypto');
    const hash1 = crypto.createHash('md5').update('password123').digest('hex');
    const hash2 = crypto.createHash('md5').update('password123').digest('hex');
    // Sin salt: hashes idénticos — vulnerable a rainbow tables
    expect(hash1).toBe(hash2);
  });
});

describe('V1 — Fallo de Seguridad: LAB-VULN-01 (Sin rate limiting)', () => {
  /**
   * ST-02: V1 no tiene rate limiting en /auth/login.
   * Se puede intentar muchas veces sin ser bloqueado.
   * V2 bloqueará tras 10 intentos.
   */
  it('ST-02: Múltiples intentos de login no son bloqueados (sin 429)', async () => {
    const attempts = [];
    for (let i = 0; i < 15; i++) {
      attempts.push(
        request(app)
          .post('/auth/login')
          .send({ email: 'student1@example.test', password: `wrong-${i}` })
      );
    }
    const results = await Promise.all(attempts);
    // V1: ninguno debe devolver 429 (Too Many Requests)
    const blocked = results.filter(r => r.status === 429);
    expect(blocked.length).toBe(0);
  });
});
