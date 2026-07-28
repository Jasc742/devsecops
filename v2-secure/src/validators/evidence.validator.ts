import { z } from 'zod';

/**
 * Validadores de entrada con Zod.
 * Corrección de LAB-VULN-02 (mass assignment) y LAB-VULN-04.
 */

export const loginSchema = z.object({
  email: z.string().email('Email inválido').max(254),
  password: z.string().min(1, 'Contraseña requerida').max(128),
});

export const createEvidenceSchema = z.object({
  title: z.string().min(3, 'Título muy corto').max(200),
  description: z.string().min(10, 'Descripción muy corta').max(5000),
  course: z.string().min(2).max(100),
  status: z.enum(['draft', 'submitted']).default('draft'),
  // owner_id NO está aquí — se deriva de la sesión (corrección LAB-VULN-02)
});

export const updateEvidenceSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().min(10).max(5000).optional(),
  course: z.string().min(2).max(100).optional(),
  status: z.enum(['draft', 'submitted']).optional(),
  // owner_id NO aceptado (corrección LAB-VULN-02)
}).refine(data => Object.keys(data).length > 0, {
  message: 'Al menos un campo debe ser proporcionado',
});

export type LoginInput = z.infer<typeof loginSchema>;
export type CreateEvidenceInput = z.infer<typeof createEvidenceSchema>;
export type UpdateEvidenceInput = z.infer<typeof updateEvidenceSchema>;
