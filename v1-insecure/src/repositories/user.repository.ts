import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export const userRepository = {
  /**
   * Buscar usuario por email con consulta parametrizada.
   * (El login tiene su propia versión insegura en evidenceRepository para SQLi demo)
   */
  async findByEmail(email: string): Promise<any | null> {
    const result = await pool.query(
      `SELECT * FROM "User" WHERE email = $1`,
      [email]
    );
    return result.rows[0] || null;
  },

  async findById(id: number): Promise<any | null> {
    const result = await pool.query(
      `SELECT id, email, role, "createdAt" FROM "User" WHERE id = $1`,
      [id]
    );
    return result.rows[0] || null;
  },

  async findAll(): Promise<any[]> {
    const result = await pool.query(
      `SELECT id, email, role, "createdAt" FROM "User" ORDER BY id`
    );
    return result.rows;
  },
};
