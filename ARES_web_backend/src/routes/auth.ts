import { Router } from 'express';
import { z } from 'zod';
import * as authService from '../services/auth.service';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { AuthRequest } from '../types';

const router = Router();

const registerSchema = z.object({
  studentId: z.string().min(3).max(20),
  password: z.string().min(6).max(100),
  nickname: z.string().min(1).max(50),
});

const loginSchema = z.object({
  studentId: z.string().min(1),
  password: z.string().min(1),
});

const updateSchema = z.object({
  nickname: z.string().min(1).max(50).optional(),
  password: z.string().min(6).max(100).optional(),
  groupId: z.string().uuid().optional(),
});

router.post('/register', validate(registerSchema), async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const result = await authService.login(req.body.studentId, req.body.password);
    res.json(result);
  } catch (err: any) {
    res.status(401).json({ error: err.message });
  }
});

router.get('/me', authenticate, async (req: AuthRequest, res, next) => {
  const user = await authService.getUserById(req.user!.userId);
  if (!user) return res.status(404).json({ error: '用户不存在' });
  const { password, ...safe } = user;
  res.json(safe);
});

router.put('/me', authenticate, validate(updateSchema), async (req: AuthRequest, res, next) => {
  const updated = await authService.updateUser(req.user!.userId, req.body);
  const { password, ...safe } = updated;
  res.json(safe);
});

export default router;
