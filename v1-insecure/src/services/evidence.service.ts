import { evidenceRepositoryV1 } from '../repositories/evidence.repository';

export const evidenceService = {
  async listEvidences(userId: number, isAdmin: boolean) {
    return evidenceRepositoryV1.findAll(userId, isAdmin);
  },

  /**
   * LAB-VULN-02: No verifica que la evidencia pertenezca al usuario autenticado.
   * Cualquier usuario puede obtener cualquier evidencia por ID.
   */
  async getEvidence(id: number, _userId: number, _isAdmin: boolean) {
    // LAB-VULN-02: Sin verificación de propiedad — devuelve la evidencia sin importar el usuario
    return evidenceRepositoryV1.findById(id);
  },

  async createEvidence(data: {
    title: string;
    description: string;
    course: string;
    status: string;
    ownerId: number;
  }) {
    // LAB-VULN-06: Sin log de creación
    return evidenceRepositoryV1.create(data);
  },

  /**
   * LAB-VULN-02: No verifica propiedad antes de actualizar.
   * Cualquier usuario autenticado puede modificar cualquier evidencia.
   */
  async updateEvidence(id: number, data: any, _userId: number) {
    // LAB-VULN-02: Sin verificación de propiedad
    // LAB-VULN-06: Sin log de modificación
    return evidenceRepositoryV1.update(id, data);
  },

  /**
   * LAB-VULN-02: Sin verificación de propiedad antes de eliminar.
   */
  async deleteEvidence(id: number, _userId: number) {
    // LAB-VULN-02: Sin verificación de propiedad
    // LAB-VULN-06: Sin log de eliminación
    return evidenceRepositoryV1.delete(id);
  },

  /**
   * LAB-VULN-03: Búsqueda con SQL injection.
   */
  async searchEvidences(query: string, userId: number) {
    return evidenceRepositoryV1.searchEvidences(query, userId);
  },

  async updateFile(id: number, fileData: {
    storedFilename: string;
    originalFilename: string;
    mimeType: string;
    sizeBytes: number;
  }) {
    // LAB-VULN-06: Sin log de subida de archivo
    return evidenceRepositoryV1.updateFile(id, fileData);
  },
};
