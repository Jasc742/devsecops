import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { requireAuth } from '../middlewares/auth.middleware';
import { evidenceService } from '../services/evidence.service';
import { config } from '../config';

export const evidenceRouter = Router();

// Asegurar que el directorio de uploads existe
if (!fs.existsSync(config.uploadDir)) {
  fs.mkdirSync(config.uploadDir, { recursive: true });
}

/**
 * LAB-VULN-04: Configuración de multer insegura.
 * - Sin validación de MIME real
 * - Sin límite de tamaño
 * - Usa nombre original del archivo (inseguro)
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, config.uploadDir);
  },
  filename: (req, file, cb) => {
    // LAB-VULN-04: Usa el nombre original del archivo del cliente — path traversal posible
    // En producción NUNCA usar el nombre del cliente directamente
    const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}_${sanitizedName}`);
  },
});

// LAB-VULN-04: Sin fileFilter real — acepta cualquier tipo
// LAB-VULN-04: Sin límite de tamaño
const upload = multer({
  storage,
  // Sin fileFilter: cualquier MIME type es aceptado
  // Sin limits: archivos de cualquier tamaño
});

// ─── GET /evidences ───────────────────────────────────────────────────────
evidenceRouter.get('/', requireAuth, async (req: Request, res: Response) => {
  const user = (req.session as any).user;
  const searchQuery = req.query.q as string || '';

  try {
    let evidences;
    if (searchQuery) {
      // LAB-VULN-03: Búsqueda con SQL injection
      evidences = await evidenceService.searchEvidences(searchQuery, user.id);
    } else {
      evidences = await evidenceService.listEvidences(user.id, user.role === 'admin');
    }
    res.render('evidences/index', { evidences, searchQuery, user });
  } catch (err) {
    throw err; // LAB-VULN-05: propaga error sin manejar
  }
});

// ─── GET /evidences/new ───────────────────────────────────────────────────
evidenceRouter.get('/new', requireAuth, (req: Request, res: Response) => {
  const user = (req.session as any).user;
  res.render('evidences/new', { user, error: null });
});

// ─── POST /evidences ──────────────────────────────────────────────────────
evidenceRouter.post('/', requireAuth, async (req: Request, res: Response) => {
  const user = (req.session as any).user;
  const { title, description, course, status, owner_id } = req.body;

  try {
    // LAB-VULN-02: El servidor acepta owner_id del cuerpo de la petición
    // Un estudiante puede crear evidencias con el ownerId de otro usuario
    const ownerId = owner_id ? parseInt(owner_id, 10) : user.id;

    await evidenceService.createEvidence({
      title,
      description,
      course,
      status: status || 'draft',
      ownerId,  // LAB-VULN-02: owner_id controlado por el cliente
    });
    res.redirect('/evidences');
  } catch (err) {
    throw err;
  }
});

// ─── GET /evidences/:id ───────────────────────────────────────────────────
evidenceRouter.get('/:id', requireAuth, async (req: Request, res: Response) => {
  const user = (req.session as any).user;
  const id = parseInt(req.params.id, 10);

  try {
    // LAB-VULN-02: No verifica que la evidencia pertenezca al usuario
    const evidence = await evidenceService.getEvidence(id, user.id, user.role === 'admin');
    if (!evidence) {
      return res.status(404).render('error', { message: 'Evidencia no encontrada', status: 404 });
    }
    res.render('evidences/show', { evidence, user });
  } catch (err) {
    throw err;
  }
});

// ─── GET /evidences/:id/edit ──────────────────────────────────────────────
evidenceRouter.get('/:id/edit', requireAuth, async (req: Request, res: Response) => {
  const user = (req.session as any).user;
  const id = parseInt(req.params.id, 10);

  try {
    // LAB-VULN-02: Sin verificación de propiedad
    const evidence = await evidenceService.getEvidence(id, user.id, user.role === 'admin');
    if (!evidence) {
      return res.status(404).render('error', { message: 'Evidencia no encontrada', status: 404 });
    }
    res.render('evidences/edit', { evidence, user, error: null });
  } catch (err) {
    throw err;
  }
});

// ─── PATCH /evidences/:id ─────────────────────────────────────────────────
evidenceRouter.patch('/:id', requireAuth, async (req: Request, res: Response) => {
  const user = (req.session as any).user;
  const id = parseInt(req.params.id, 10);
  const { title, description, course, status } = req.body;

  try {
    // LAB-VULN-02: Sin verificación de propiedad — cualquier usuario puede editar
    await evidenceService.updateEvidence(id, { title, description, course, status }, user.id);
    res.redirect(`/evidences/${id}`);
  } catch (err) {
    throw err;
  }
});

// ─── DELETE /evidences/:id ────────────────────────────────────────────────
evidenceRouter.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  const user = (req.session as any).user;
  const id = parseInt(req.params.id, 10);

  try {
    // LAB-VULN-02: Sin verificación de propiedad
    await evidenceService.deleteEvidence(id, user.id);
    res.redirect('/evidences');
  } catch (err) {
    throw err;
  }
});

// ─── POST /evidences/:id/file ─────────────────────────────────────────────
evidenceRouter.post('/:id/file', requireAuth, upload.single('file'), async (req: Request, res: Response) => {
  const user = (req.session as any).user;
  const id = parseInt(req.params.id, 10);

  if (!req.file) {
    return res.status(400).render('error', { message: 'No se recibió archivo', status: 400 });
  }

  try {
    // LAB-VULN-02: Sin verificación de propiedad
    // LAB-VULN-04: Acepta cualquier tipo de archivo sin validación real
    await evidenceService.updateFile(id, {
      storedFilename: req.file.filename,
      originalFilename: req.file.originalname,
      // LAB-VULN-04: Confía en el Content-Type declarado por el cliente
      mimeType: req.file.mimetype,
      sizeBytes: req.file.size,
    });
    res.redirect(`/evidences/${id}`);
  } catch (err) {
    throw err;
  }
});

// ─── GET /evidences/:id/file ──────────────────────────────────────────────
evidenceRouter.get('/:id/file', requireAuth, async (req: Request, res: Response) => {
  const user = (req.session as any).user;
  const id = parseInt(req.params.id, 10);

  try {
    // LAB-VULN-02: Sin verificación de propiedad — cualquier usuario puede descargar
    const evidence = await evidenceService.getEvidence(id, user.id, user.role === 'admin');
    if (!evidence || !evidence.storedFilename) {
      return res.status(404).render('error', { message: 'Archivo no encontrado', status: 404 });
    }

    const filePath = path.join(config.uploadDir, evidence.storedFilename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).render('error', { message: 'Archivo no encontrado en disco', status: 404 });
    }

    res.download(filePath, evidence.originalFilename || evidence.storedFilename);
  } catch (err) {
    throw err;
  }
});
