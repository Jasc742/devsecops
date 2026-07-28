import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { requireAuth } from '../middlewares/auth.middleware';
import { evidenceService } from '../services/evidence.service';
import { createEvidenceSchema, updateEvidenceSchema } from '../validators/evidence.validator';
import { config } from '../config';
import { auditLog } from '../logger';

function detectFileType(buffer: Buffer): { mime: string; ext: string } | null {
  if (!buffer || buffer.length < 4) return null;

  if (buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46) {
    return { mime: 'application/pdf', ext: 'pdf' };
  }
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) {
    return { mime: 'image/png', ext: 'png' };
  }
  if (buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }

  let isText = true;
  const checkLen = Math.min(buffer.length, 512);
  for (let i = 0; i < checkLen; i++) {
    if (buffer[i] === 0x00) {
      isText = false;
      break;
    }
  }
  if (isText) {
    return { mime: 'text/plain', ext: 'txt' };
  }

  return null;
}

export const evidenceRouter = Router();

// ─── Tipos de archivo permitidos (corrección LAB-VULN-04) ─────────────────
const ALLOWED_MIME_TYPES = new Set(['application/pdf', 'image/png', 'image/jpeg', 'text/plain']);
const ALLOWED_EXTENSIONS = new Set(['.pdf', '.png', '.jpg', '.jpeg', '.txt']);
const MAX_FILE_SIZE = config.maxFileSizeMb * 1024 * 1024;

// Asegurar que el directorio de uploads existe
if (!fs.existsSync(config.uploadDir)) {
  fs.mkdirSync(config.uploadDir, { recursive: true });
}

/**
 * Configuración de multer v2-secure.
 * Corrección de LAB-VULN-04:
 * - UUID como nombre almacenado (nunca el del cliente)
 * - Límite de tamaño configurable
 * - fileFilter como primera barrera (segunda será magic bytes)
 */
const storage = multer.memoryStorage(); // Buffer en memoria para validar magic bytes

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const declaredMime = file.mimetype.toLowerCase();

    if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(declaredMime)) {
      cb(null, false); // Rechazar sin error — manejamos abajo
      return;
    }
    cb(null, true);
  },
});

// ─── GET /evidences ───────────────────────────────────────────────────────
evidenceRouter.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  const user = req.session.user!;
  const searchQuery = (req.query['q'] as string) || '';

  try {
    const evidences = searchQuery
      ? await evidenceService.searchEvidences(searchQuery, user.id, user.role === 'admin', req.correlationId)
      : await evidenceService.listEvidences(user.id, user.role === 'admin', req.correlationId);

    res.render('evidences/index', { evidences, searchQuery, user });
  } catch (err) {
    next(err);
  }
});

// ─── GET /evidences/new ───────────────────────────────────────────────────
evidenceRouter.get('/new', requireAuth, (req: Request, res: Response) => {
  res.render('evidences/new', { user: req.session.user, error: null });
});

// ─── POST /evidences ──────────────────────────────────────────────────────
evidenceRouter.post('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  const user = req.session.user!;

  const parsed = createEvidenceSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.render('evidences/new', {
      user,
      error: parsed.error.errors.map(e => e.message).join('; '),
    });
  }

  try {
    // owner_id derivado de la sesión — nunca del cuerpo (corrección LAB-VULN-02)
    await evidenceService.createEvidence(parsed.data, user.id, req.correlationId);
    res.redirect('/evidences');
  } catch (err) {
    next(err);
  }
});

// ─── GET /evidences/:id ───────────────────────────────────────────────────
evidenceRouter.get('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  const user = req.session.user!;
  const id = parseInt(req.params['id'], 10);
  if (isNaN(id)) return res.status(400).render('error', { message: 'ID inválido', status: 400, correlationId: req.correlationId });

  try {
    const result = await evidenceService.getEvidence(id, user.id, user.role === 'admin', req.correlationId);
    if (!result) return res.status(404).render('error', { message: 'No encontrado', status: 404, correlationId: req.correlationId });
    if (result === 'FORBIDDEN') return res.status(403).render('error', { message: 'Acceso denegado', status: 403, correlationId: req.correlationId });

    res.render('evidences/show', { evidence: result, user });
  } catch (err) {
    next(err);
  }
});

// ─── GET /evidences/:id/edit ──────────────────────────────────────────────
evidenceRouter.get('/:id/edit', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  const user = req.session.user!;
  const id = parseInt(req.params['id'], 10);
  if (isNaN(id)) return res.status(400).render('error', { message: 'ID inválido', status: 400, correlationId: req.correlationId });

  try {
    const result = await evidenceService.getEvidence(id, user.id, user.role === 'admin', req.correlationId);
    if (!result) return res.status(404).render('error', { message: 'No encontrado', status: 404, correlationId: req.correlationId });
    if (result === 'FORBIDDEN') return res.status(403).render('error', { message: 'Acceso denegado', status: 403, correlationId: req.correlationId });

    res.render('evidences/edit', { evidence: result, user, error: null });
  } catch (err) {
    next(err);
  }
});

// ─── PATCH /evidences/:id ─────────────────────────────────────────────────
evidenceRouter.patch('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  const user = req.session.user!;
  const id = parseInt(req.params['id'], 10);
  if (isNaN(id)) return res.status(400).json({ error: 'ID inválido' });

  const parsed = updateEvidenceSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors.map(e => e.message).join('; ') });
  }

  try {
    const result = await evidenceService.updateEvidence(id, parsed.data, user.id, user.role === 'admin', req.correlationId);
    if (!result) return res.status(404).render('error', { message: 'No encontrado', status: 404, correlationId: req.correlationId });
    if (result === 'FORBIDDEN') return res.status(403).render('error', { message: 'Acceso denegado', status: 403, correlationId: req.correlationId });

    res.redirect(`/evidences/${id}`);
  } catch (err) {
    next(err);
  }
});

// ─── DELETE /evidences/:id ────────────────────────────────────────────────
evidenceRouter.delete('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  const user = req.session.user!;
  const id = parseInt(req.params['id'], 10);
  if (isNaN(id)) return res.status(400).json({ error: 'ID inválido' });

  try {
    const result = await evidenceService.deleteEvidence(id, user.id, user.role === 'admin', req.correlationId);
    if (!result) return res.status(404).render('error', { message: 'No encontrado', status: 404, correlationId: req.correlationId });
    if (result === 'FORBIDDEN') return res.status(403).render('error', { message: 'Acceso denegado', status: 403, correlationId: req.correlationId });

    res.redirect('/evidences');
  } catch (err) {
    next(err);
  }
});

// ─── POST /evidences/:id/file ─────────────────────────────────────────────
evidenceRouter.post('/:id/file', requireAuth, upload.single('file'), async (req: Request, res: Response, next: NextFunction) => {
  const user = req.session.user!;
  const id = parseInt(req.params['id'], 10);
  if (isNaN(id)) return res.status(400).render('error', { message: 'ID inválido', status: 400, correlationId: req.correlationId });

  if (!req.file) {
    auditLog({
      correlation_id: req.correlationId,
      actor: String(user.id),
      action: 'FILE_REJECTED',
      resource: `evidence:${id}/file`,
      result: 'DENIED',
      reason: 'File type or size not allowed',
    });
    return res.status(415).render('error', {
      message: 'Tipo de archivo no permitido o tamaño excedido. Solo PDF, PNG, JPG y TXT (máx. 5 MB).',
      status: 415,
      correlationId: req.correlationId,
    });
  }

  try {
    // Corrección LAB-VULN-04: Verificar magic bytes del archivo
    const detectedType = detectFileType(req.file.buffer);
    const actualMime = detectedType?.mime || 'application/octet-stream';

    if (!ALLOWED_MIME_TYPES.has(actualMime)) {
      auditLog({
        correlation_id: req.correlationId,
        actor: String(user.id),
        action: 'FILE_REJECTED',
        resource: `evidence:${id}/file`,
        result: 'DENIED',
        reason: `Magic bytes mismatch: detected=${actualMime}, declared=${req.file.mimetype}`,
      });
      return res.status(415).render('error', {
        message: 'El contenido del archivo no corresponde al tipo declarado.',
        status: 415,
        correlationId: req.correlationId,
      });
    }

    // Corrección LAB-VULN-04: UUID como nombre almacenado
    const ext = detectedType?.ext || path.extname(req.file.originalname).slice(1);
    const storedFilename = `${uuidv4()}.${ext}`;
    const storedPath = path.join(config.uploadDir, storedFilename);

    // Saneamiento del nombre original (solo como metadato)
    const safeOriginalName = path.basename(req.file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_').substring(0, 200);

    fs.writeFileSync(storedPath, req.file.buffer);

    const result = await evidenceService.updateFile(
      id,
      {
        storedFilename,
        originalFilename: safeOriginalName,
        mimeType: actualMime,
        sizeBytes: req.file.size,
      },
      user.id,
      user.role === 'admin',
      req.correlationId
    );

    if (result === 'FORBIDDEN') {
      // Limpiar archivo subido si no tiene permiso
      fs.unlinkSync(storedPath);
      return res.status(403).render('error', { message: 'Acceso denegado', status: 403, correlationId: req.correlationId });
    }

    res.redirect(`/evidences/${id}`);
  } catch (err) {
    next(err);
  }
});

// ─── GET /evidences/:id/file ──────────────────────────────────────────────
evidenceRouter.get('/:id/file', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  const user = req.session.user!;
  const id = parseInt(req.params['id'], 10);
  if (isNaN(id)) return res.status(400).render('error', { message: 'ID inválido', status: 400, correlationId: req.correlationId });

  try {
    // Corrección LAB-VULN-02: verificar propiedad antes de descargar
    const result = await evidenceService.getEvidence(id, user.id, user.role === 'admin', req.correlationId);
    if (!result) return res.status(404).render('error', { message: 'No encontrado', status: 404, correlationId: req.correlationId });
    if (result === 'FORBIDDEN') return res.status(403).render('error', { message: 'Acceso denegado', status: 403, correlationId: req.correlationId });
    if (!result.storedFilename) return res.status(404).render('error', { message: 'Archivo no encontrado', status: 404, correlationId: req.correlationId });

    const filePath = path.join(config.uploadDir, result.storedFilename);

    // Corrección path traversal: verificar que el archivo esté dentro de uploadDir
    const resolvedPath = path.resolve(filePath);
    const resolvedUploadDir = path.resolve(config.uploadDir);
    if (!resolvedPath.startsWith(resolvedUploadDir + path.sep)) {
      return res.status(400).render('error', { message: 'Ruta inválida', status: 400, correlationId: req.correlationId });
    }

    if (!fs.existsSync(resolvedPath)) {
      return res.status(404).render('error', { message: 'Archivo no encontrado en disco', status: 404, correlationId: req.correlationId });
    }

    auditLog({
      correlation_id: req.correlationId,
      actor: String(user.id),
      action: 'FILE_DOWNLOAD',
      resource: `evidence:${id}/file`,
      result: 'SUCCESS',
    });

    res.download(resolvedPath, result.originalFilename || result.storedFilename);
  } catch (err) {
    next(err);
  }
});
