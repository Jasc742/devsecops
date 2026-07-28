import { prisma } from '../db';
import { Evidence, Role, Status } from '@prisma/client';

/**
 * Repositorio de evidencias v2-secure.
 * Corrección de LAB-VULN-03: Prisma ORM con consultas parametrizadas.
 * Corrección de LAB-VULN-02: Verificación de propiedad implementada en servicios.
 */
export const evidenceRepository = {

  /**
   * Listar evidencias.
   * Si isAdmin=true devuelve todas; si no, solo las del owner.
   */
  async findAll(userId: number, isAdmin: boolean): Promise<Evidence[]> {
    return prisma.evidence.findMany({
      where: isAdmin ? {} : { ownerId: userId },
      include: { owner: { select: { email: true } } },
      orderBy: { createdAt: 'desc' },
    });
  },

  /**
   * Buscar evidencias con Prisma (parametrizado, sin concatenación).
   * Corrección de LAB-VULN-03.
   */
  async search(query: string, userId: number, isAdmin: boolean): Promise<Evidence[]> {
    return prisma.evidence.findMany({
      where: {
        AND: [
          isAdmin ? {} : { ownerId: userId },
          {
            OR: [
              { title: { contains: query, mode: 'insensitive' } },
              { description: { contains: query, mode: 'insensitive' } },
            ],
          },
        ],
      },
      include: { owner: { select: { email: true } } },
      orderBy: { createdAt: 'desc' },
    });
  },

  async findById(id: number): Promise<(Evidence & { owner: { email: string } }) | null> {
    return prisma.evidence.findUnique({
      where: { id },
      include: { owner: { select: { email: true } } },
    });
  },

  async create(data: {
    title: string;
    description: string;
    course: string;
    status: Status;
    ownerId: number;
  }): Promise<Evidence> {
    return prisma.evidence.create({ data });
  },

  async update(id: number, data: {
    title?: string;
    description?: string;
    course?: string;
    status?: Status;
  }): Promise<Evidence | null> {
    return prisma.evidence.update({
      where: { id },
      data,
    });
  },

  async delete(id: number): Promise<void> {
    await prisma.evidence.delete({ where: { id } });
  },

  async updateFile(id: number, fileData: {
    storedFilename: string;
    originalFilename: string;
    mimeType: string;
    sizeBytes: number;
  }): Promise<void> {
    await prisma.evidence.update({
      where: { id },
      data: fileData,
    });
  },
};
