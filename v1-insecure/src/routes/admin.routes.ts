import { Router, Request, Response } from 'express';
import { requireAdmin } from '../middlewares/auth.middleware';
import { evidenceService } from '../services/evidence.service';
import { userRepository } from '../repositories/user.repository';

export const adminRouter = Router();

/**
 * GET /admin/evidences
 * Panel de administración — lista todas las evidencias y usuarios.
 */
adminRouter.get('/evidences', requireAdmin, async (req: Request, res: Response) => {
  const user = (req.session as any).user;
  try {
    const [evidences, users] = await Promise.all([
      evidenceService.listEvidences(user.id, true),
      userRepository.findAll(),
    ]);
    res.render('admin/evidences', { evidences, users, user });
  } catch (err) {
    throw err;
  }
});

/**
 * GET /admin/users
 * Lista de usuarios para admin.
 */
adminRouter.get('/users', requireAdmin, async (req: Request, res: Response) => {
  const user = (req.session as any).user;
  try {
    const users = await userRepository.findAll();
    res.render('admin/users', { users, user });
  } catch (err) {
    throw err;
  }
});
