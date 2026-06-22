import { Router } from 'express';
import { z } from 'zod';
import * as userService from '../services/user.service';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();
router.use(authenticate);

const updateRoleSchema = z.object({
  role: z.enum(['LEADER', 'ADMIN', 'MEMBER']),
});

router.get('/', async (req, res) => {
  const { page = '1', limit = '50', q, groupId, role } = req.query;
  const result = await userService.getUsers({
    page: parseInt(page as string, 10),
    limit: Math.min(parseInt(limit as string, 10), 100),
    q: q as string,
    groupId: groupId as string,
    role: role as string,
  });
  res.json(result);
});

router.get('/:id', async (req, res) => {
  const user = await userService.getUserById(req.params.id);
  if (!user) return res.status(404).json({ error: '用户不存在' });
  res.json(user);
});

router.put('/:id/role', authorize('LEADER', 'ADMIN'), validate(updateRoleSchema), async (req, res) => {
  const user = await userService.updateUserRole(req.params.id, req.body.role);
  res.json(user);
});

export default router;
