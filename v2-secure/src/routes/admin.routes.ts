import { Router, Request, Response, NextFunction } from 'express';
import { requireAdmin } from '../middlewares/auth.middleware';
import { evidenceService } from '../services/evidence.service';
import { userRepository } from '../repositories/user.repository';

export const adminRouter = Router();

adminRouter.get('/evidences', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  const user = req.session.user!;
  try {
    const [evidences, users] = await Promise.all([
      evidenceService.listEvidences(user.id, true, req.correlationId),
      userRepository.findAll(),
    ]);
    res.render('admin/evidences', { evidences, users, user });
  } catch (err) {
    next(err);
  }
});
