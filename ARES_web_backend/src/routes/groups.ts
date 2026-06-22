import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();
router.use(authenticate);

const createSchema = z.object({
  name: z.string().min(1).max(20),
  color: z.string().min(1).max(7).optional(),
  sortOrder: z.number().int().optional(),
});

const updateSchema = z.object({
  name: z.string().min(1).max(20).optional(),
  color: z.string().min(1).max(7).optional(),
  sortOrder: z.number().int().optional(),
});

router.get('/', async (_req, res) => {
  const groups = await prisma.group.findMany({
    orderBy: { sortOrder: 'asc' },
    include: {
      _count: { select: { projects: true, users: true, posts: true } },
    },
  });
  res.json(groups);
});

router.get('/:id', async (req, res) => {
  const group = await prisma.group.findUnique({
    where: { id: req.params.id },
    include: {
      _count: { select: { projects: true, users: true, posts: true } },
    },
  });
  if (!group) return res.status(404).json({ error: '组别不存在' });
  res.json(group);
});

router.post('/', authorize('LEADER', 'ADMIN'), validate(createSchema), async (req, res) => {
  const group = await prisma.group.create({
    data: {
      name: req.body.name,
      color: req.body.color || '#06b6d4',
      sortOrder: req.body.sortOrder ?? 0,
    },
  });
  res.status(201).json(group);
});

router.put('/:id', authorize('LEADER', 'ADMIN'), validate(updateSchema), async (req, res) => {
  const group = await prisma.group.update({
    where: { id: req.params.id },
    data: req.body,
  });
  res.json(group);
});

router.delete('/:id', authorize('LEADER', 'ADMIN'), async (req, res) => {
  await prisma.group.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

export default router;
