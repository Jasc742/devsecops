import argon2 from 'argon2';
import { userRepository } from '../repositories/user.repository';
import { auditLog } from '../logger';

/**
 * Servicio de autenticación v2-secure.
 * Correcciones:
 * - LAB-VULN-01: Argon2id en lugar de MD5
 * - LAB-VULN-06: Logging de intentos exitosos y fallidos
 */
export const authService = {
  async login(
    email: string,
    password: string,
    correlationId: string
  ): Promise<{ id: number; email: string; role: string } | null> {
    const user = await userRepository.findByEmail(email);

    if (!user) {
      // Respuesta genérica — no revelar si el email existe (user enumeration)
      auditLog({
        correlation_id: correlationId,
        actor: email,
        action: 'LOGIN_FAILED',
        resource: '/auth/login',
        result: 'DENIED',
        reason: 'User not found',
      });
      return null;
    }

    let isValid = false;
    try {
      // Corrección LAB-VULN-01: Argon2id con verify
      isValid = await argon2.verify(user.password, password);
    } catch {
      // Error en verify — tratar como fallo silencioso
      isValid = false;
    }

    if (!isValid) {
      auditLog({
        correlation_id: correlationId,
        actor: email,
        action: 'LOGIN_FAILED',
        resource: '/auth/login',
        result: 'DENIED',
        reason: 'Invalid password',
      });
      return null;
    }

    auditLog({
      correlation_id: correlationId,
      actor: email,
      action: 'LOGIN_SUCCESS',
      resource: '/auth/login',
      result: 'SUCCESS',
    });

    return { id: user.id, email: user.email, role: user.role };
  },
};
