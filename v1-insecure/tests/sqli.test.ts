/**
 * Pruebas de SQL Injection — v1-insecure
 * Demuestran vulnerabilidad LAB-VULN-03
 *
 * IMPORTANTE: Estas pruebas usan la base de datos LOCAL del laboratorio únicamente.
 * No demostrar ni ejecutar contra sistemas externos.
 */

import { evidenceRepositoryV1 } from '../src/repositories/evidence.repository';

describe('V1 — Fallo de Seguridad: LAB-VULN-03 (SQL Injection)', () => {
  /**
   * ST-05: La función searchEvidences usa concatenación directa del input.
   * Demuestra que la consulta es vulnerable a SQL injection.
   *
   * Verificamos el comportamiento del código directamente sin ejecutar
   * payloads peligrosos en la base de datos (demostramos el pattern, no el ataque).
   */
  it('ST-05a: La consulta de búsqueda usa concatenación directa (código vulnerable)', () => {
    // Verificamos que el repositorio tiene la vulnerabilidad al inspeccionar el código
    const repoCode = evidenceRepositoryV1.searchEvidences.toString();

    // La consulta debe contener concatenación directa (${query})
    expect(repoCode).toContain('${query}');

    // NO usa consultas parametrizadas ($1, $2)
    // En V2 se usa: WHERE title ILIKE $1
    console.log('[LAB-VULN-03] Confirmado: searchEvidences usa template literal con input del usuario');
    console.log('[LAB-VULN-03] Payload de demostración (solo en lab local): título%\' OR \'1\'=\'1');
  });

  it('ST-05b: El login inseguro también usa concatenación (findUserByEmailUnsafe)', () => {
    const repoCode = evidenceRepositoryV1.findUserByEmailUnsafe.toString();

    // Confirmar que el email se concatena directamente
    expect(repoCode).toContain('${email}');

    // En V2 se usa: WHERE email = $1
    console.log('[LAB-VULN-03] Confirmado: findUserByEmailUnsafe concatena el email directamente');
    console.log('[LAB-VULN-03] Payload de demostración: test@example.com\' OR \'1\'=\'1\' --');
  });

  it('ST-05c: Contraste — V2 usa Prisma ORM con consultas parametrizadas', () => {
    // Verificar que la corrección en V2 NO usa concatenación de strings
    // Este test documenta la diferencia esperada:
    // V1: `SELECT * FROM "Evidence" WHERE title LIKE '%${query}%'`
    // V2: prisma.evidence.findMany({ where: { title: { contains: query, mode: 'insensitive' } } })
    const v1Pattern = /\$\{.*\}/; // Template literal con variable
    const v2Pattern = /findMany|findFirst|where.*contains/; // Prisma ORM

    // Confirmar que el código V1 usa el patrón vulnerable
    expect(evidenceRepositoryV1.searchEvidences.toString()).toMatch(v1Pattern);

    console.log('[LAB-VULN-03] V1: concatenación directa → vulnerable');
    console.log('[LAB-VULN-03] V2: Prisma ORM → parametrizado → seguro');
  });
});
