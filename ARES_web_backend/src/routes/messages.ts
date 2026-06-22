import { Router } from 'express';
import { z } from 'zod';
import * as messageService from '../services/message.service';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { AuthRequest } from '../types';

const router = Router();
router.use(authenticate);

const sendSchema = z.object({
  content: z.string().min(1),
  recipientIds: z.array(z.string().uuid()).optional(),
  groupId: z.string().uuid().optional(),
});

router.get('/', async (req: AuthRequest, res) => {
  const { unread, page = '1', limit = '20' } = req.query;
  const result = await messageService.getMessages({
    userId: req.user!.userId,
    page: parseInt(page as string, 10),
    limit: Math.min(parseInt(limit as string, 10), 50),
    unread: unread === 'true',
  });
  res.json(result);
});

router.get('/unread-count', async (req: AuthRequest, res) => {
  const count = await messageService.getUnreadCount(req.user!.userId);
  res.json({ count });
});

router.post('/', validate(sendSchema), async (req: AuthRequest, res) => {
  const message = await messageService.sendMessage({
    senderId: req.user!.userId,
    ...req.body,
  });
  res.status(201).json(message);
});

router.put('/:id/read', async (req: AuthRequest, res) => {
  await messageService.markAsRead(req.params.id, req.user!.userId);
  res.json({ success: true });
});

router.put('/read-all', async (req: AuthRequest, res) => {
  await messageService.markAllAsRead(req.user!.userId);
  res.json({ success: true });
});

router.put('/:id/pin', async (req: AuthRequest, res) => {
  const result = await messageService.togglePin(req.params.id, req.user!.userId);
  res.json(result);
});

router.delete('/:id', authorize('LEADER', 'ADMIN'), async (req, res) => {
  await messageService.deleteMessage(req.params.id);
  res.json({ success: true });
});

export default router;
