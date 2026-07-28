import { evidenceRepository } from '../repositories/evidence.repository';
import { auditLog } from '../logger';
import { Status } from '@prisma/client';

/**
 * Servicio de evidencias v2-secure.
 * Correcciones:
 * - LAB-VULN-02: Verificación de propiedad en cada operación
 * - LAB-VULN-06: Logging de todos los eventos relevantes
 * - LAB-VULN-03: Prisma ORM parametrizado (en repository)
 */
export const evidenceService = {

  async listEvidences(userId: number, isAdmin: boolean, correlationId: string) {
    const evidences = await evidenceRepository.findAll(userId, isAdmin);
    auditLog({
      correlation_id: correlationId,
      actor: String(userId),
      action: 'EVIDENCE_LIST',
      result: 'SUCCESS',
    });
    return evidences;
  },

  async searchEvidences(query: string, userId: number, isAdmin: boolean, correlationId: string) {
    return evidenceRepository.search(query, userId, isAdmin);
  },

  /**
   * Corrección LAB-VULN-02: devuelve null (→ 403/404) si no pertenece al usuario.
   */
  async getEvidence(id: number, userId: number, isAdmin: boolean, correlationId: string) {
    const evidence = await evidenceRepository.findById(id);
    if (!evidence) return null;

    // Verificación de propiedad (deny-by-default)
    if (!isAdmin && evidence.ownerId !== userId) {
      auditLog({
        correlation_id: correlationId,
        actor: String(userId),
        action: 'ACCESS_DENIED',
        resource: `evidence:${id}`,
        result: 'DENIED',
        reason: 'Evidence belongs to another user',
      });
      return 'FORBIDDEN'; // Indicador para el controlador
    }

    auditLog({
      correlation_id: correlationId,
      actor: String(userId),
      action: 'EVIDENCE_READ',
      resource: `evidence:${id}`,
      result: 'SUCCESS',
    });
    return evidence;
  },

  async createEvidence(
    data: { title: string; description: string; course: string; status: string },
    userId: number,
    correlationId: string
  ) {
    // owner_id derivado de la sesión — no del cliente (corrección LAB-VULN-02)
    const evidence = await evidenceRepository.create({
      ...data,
      status: data.status as Status,
      ownerId: userId,
    });
    auditLog({
      correlation_id: correlationId,
      actor: String(userId),
      action: 'EVIDENCE_CREATE',
      resource: `evidence:${evidence.id}`,
      result: 'SUCCESS',
    });
    return evidence;
  },

  async updateEvidence(
    id: number,
    data: Partial<{ title: string; description: string; course: string; status: string }>,
    userId: number,
    isAdmin: boolean,
    correlationId: string
  ) {
    const evidence = await evidenceRepository.findById(id);
    if (!evidence) return null;

    // Corrección LAB-VULN-02: verificar propiedad antes de modificar
    if (!isAdmin && evidence.ownerId !== userId) {
      auditLog({
        correlation_id: correlationId,
        actor: String(userId),
        action: 'ACCESS_DENIED',
        resource: `evidence:${id}`,
        result: 'DENIED',
        reason: 'Cannot update evidence belonging to another user',
      });
      return 'FORBIDDEN';
    }

    const updated = await evidenceRepository.update(id, {
      ...data,
      status: data.status as Status | undefined,
    });
    auditLog({
      correlation_id: correlationId,
      actor: String(userId),
      action: 'EVIDENCE_UPDATE',
      resource: `evidence:${id}`,
      result: 'SUCCESS',
    });
    return updated;
  },

  async deleteEvidence(
    id: number,
    userId: number,
    isAdmin: boolean,
    correlationId: string
  ) {
    const evidence = await evidenceRepository.findById(id);
    if (!evidence) return null;

    // Corrección LAB-VULN-02: verificar propiedad
    if (!isAdmin && evidence.ownerId !== userId) {
      auditLog({
        correlation_id: correlationId,
        actor: String(userId),
        action: 'ACCESS_DENIED',
        resource: `evidence:${id}`,
        result: 'DENIED',
        reason: 'Cannot delete evidence belonging to another user',
      });
      return 'FORBIDDEN';
    }

    await evidenceRepository.delete(id);
    auditLog({
      correlation_id: correlationId,
      actor: String(userId),
      action: 'EVIDENCE_DELETE',
      resource: `evidence:${id}`,
      result: 'SUCCESS',
    });
    return true;
  },

  async updateFile(
    id: number,
    fileData: { storedFilename: string; originalFilename: string; mimeType: string; sizeBytes: number },
    userId: number,
    isAdmin: boolean,
    correlationId: string
  ) {
    const evidence = await evidenceRepository.findById(id);
    if (!evidence) return null;

    if (!isAdmin && evidence.ownerId !== userId) {
      auditLog({
        correlation_id: correlationId,
        actor: String(userId),
        action: 'ACCESS_DENIED',
        resource: `evidence:${id}/file`,
        result: 'DENIED',
        reason: 'Cannot upload file to evidence belonging to another user',
      });
      return 'FORBIDDEN';
    }

    await evidenceRepository.updateFile(id, fileData);
    auditLog({
      correlation_id: correlationId,
      actor: String(userId),
      action: 'FILE_UPLOAD',
      resource: `evidence:${id}/file`,
      result: 'SUCCESS',
    });
    return true;
  },
};
