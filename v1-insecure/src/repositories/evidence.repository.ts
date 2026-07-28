import { Pool } from 'pg';

// Pool de conexión directa para demostrar SQL injection (LAB-VULN-03)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

/**
 * Repositorio de evidencias para v1-insecure.
 *
 * LAB-VULN-03: La función searchEvidences usa concatenación directa
 * de input del usuario en la consulta SQL. Esto permite SQL injection.
 *
 * Este adaptador está aislado deliberadamente para demostración académica.
 * Ver la corrección en v2-secure/src/repositories/evidence.repository.ts
 */
export const evidenceRepositoryV1 = {

  /**
   * LAB-VULN-03: SQL INJECTION
   * El parámetro `query` se concatena directamente en la consulta.
   * Payload de demostración: ' OR '1'='1
   *
   * SOLO usar contra la base de datos local del laboratorio.
   */
  async searchEvidences(query: string, userId: number): Promise<any[]> {
    // LAB-VULN-03: Concatenación directa — NUNCA en producción
    const sql = `
      SELECT e.*, u.email as owner_email
      FROM "Evidence" e
      JOIN "User" u ON e."ownerId" = u.id
      WHERE e.title LIKE '%${query}%'
        OR e.description LIKE '%${query}%'
    `;
    // Nota: LAB-VULN-02 también aplica aquí — no se filtra por userId
    const result = await pool.query(sql);
    return result.rows;
  },

  /**
   * LAB-VULN-03 (login): El login también usa concatenación.
   * Permite bypass con: ' OR '1'='1' --
   */
  async findUserByEmailUnsafe(email: string): Promise<any | null> {
    // LAB-VULN-03: concatenación en WHERE
    const sql = `SELECT * FROM "User" WHERE email = '${email}'`;
    const result = await pool.query(sql);
    return result.rows[0] || null;
  },

  async findAll(userId: number, isAdmin: boolean): Promise<any[]> {
    const where = isAdmin ? '' : `WHERE e."ownerId" = ${userId}`;
    const sql = `
      SELECT e.*, u.email as owner_email
      FROM "Evidence" e
      JOIN "User" u ON e."ownerId" = u.id
      ${where}
      ORDER BY e."createdAt" DESC
    `;
    const result = await pool.query(sql);
    return result.rows;
  },

  async findById(id: number): Promise<any | null> {
    const sql = `
      SELECT e.*, u.email as owner_email
      FROM "Evidence" e
      JOIN "User" u ON e."ownerId" = u.id
      WHERE e.id = $1
    `;
    const result = await pool.query(sql, [id]);
    return result.rows[0] || null;
  },

  async create(data: {
    title: string;
    description: string;
    course: string;
    status: string;
    ownerId: number;
  }): Promise<any> {
    const sql = `
      INSERT INTO "Evidence" (title, description, course, status, "ownerId", "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
      RETURNING *
    `;
    const result = await pool.query(sql, [
      data.title,
      data.description,
      data.course,
      data.status,
      data.ownerId,
    ]);
    return result.rows[0];
  },

  async update(id: number, data: Partial<{
    title: string;
    description: string;
    course: string;
    status: string;
  }>): Promise<any | null> {
    const fields = Object.entries(data)
      .map(([k, _], i) => `"${k}" = $${i + 2}`)
      .join(', ');
    const values = Object.values(data);
    const sql = `
      UPDATE "Evidence"
      SET ${fields}, "updatedAt" = NOW()
      WHERE id = $1
      RETURNING *
    `;
    const result = await pool.query(sql, [id, ...values]);
    return result.rows[0] || null;
  },

  async delete(id: number): Promise<void> {
    await pool.query(`DELETE FROM "Evidence" WHERE id = $1`, [id]);
  },

  async updateFile(id: number, fileData: {
    storedFilename: string;
    originalFilename: string;
    mimeType: string;
    sizeBytes: number;
  }): Promise<void> {
    await pool.query(
      `UPDATE "Evidence"
       SET "storedFilename" = $1, "originalFilename" = $2, "mimeType" = $3, "sizeBytes" = $4, "updatedAt" = NOW()
       WHERE id = $5`,
      [fileData.storedFilename, fileData.originalFilename, fileData.mimeType, fileData.sizeBytes, id]
    );
  },
};

export { pool };
