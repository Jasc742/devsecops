import crypto from 'crypto';
import { evidenceRepositoryV1 } from '../repositories/evidence.repository';
import { userRepository } from '../repositories/user.repository';

// LAB-VULN-01: MD5 sin salt
function md5Hash(password: string): string {
  return crypto.createHash('md5').update(password).digest('hex');
}

export const authService = {
  /**
   * Autenticar usuario.
   * LAB-VULN-01: compara MD5 sin salt.
   * LAB-VULN-03 (opcional): puede usar findUserByEmailUnsafe para demo SQLi en login.
   */
  async login(email: string, password: string): Promise<any | null> {
    // LAB-VULN-06: Sin logging del intento de login
    const user = await userRepository.findByEmail(email);
    if (!user) return null;

    const hashedInput = md5Hash(password);
    // LAB-VULN-01: comparación de MD5
    if (user.password !== hashedInput) return null;

    // LAB-VULN-06: Sin log de login exitoso
    return user;
  },

  /**
   * Login inseguro que usa SQL concatenado — para demostración LAB-VULN-03.
   * Solo disponible para pruebas académicas.
   */
  async loginUnsafe(email: string, _password: string): Promise<any | null> {
    // LAB-VULN-03: email se concatena directamente — SQLi posible
    return evidenceRepositoryV1.findUserByEmailUnsafe(email);
  },
};
