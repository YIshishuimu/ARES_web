import { Router } from 'express';
import { z } from 'zod';
import * as projectService from '../services/project.service';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

router.use(authenticate);

const createSchema = z.object({
  groupId: z.string().uuid(),
  parentId: z.string().uuid().optional(),
  label: z.string().min(1).max(100),
  status: z.enum(['TODO', 'IN_PROGRESS', 'COMPLETED']).optional(),
  isLarge: z.boolean().optional(),
  assigneeIds: z.array(z.string().uuid()).optional(),
});

const updateSchema = z.object({
  label: z.string().min(1).max(100).optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'COMPLETED']).optional(),
  assigneeIds: z.array(z.string().uuid()).optional(),
});

router.get('/', async (req, res, next) => {
  const { groupId } = req.query as Record<string, string>;
  const projects = await projectService.getProjectsByGroup(groupId);
  res.json(projects);
});

router.post('/', authorize('LEADER', 'ADMIN'), validate(createSchema), async (req, res, next) => {
  const project = await projectService.createProject(req.body);
  res.status(201).json(project);
});

router.put('/:id', authorize('LEADER', 'ADMIN'), validate(updateSchema), async (req, res, next) => {
  const project = await projectService.updateProject(req.params.id, req.body);
  res.json(project);
});

router.delete('/:id', authorize('LEADER', 'ADMIN'), async (req, res, next) => {
  await projectService.deleteProject(req.params.id);
  res.json({ success: true });
});

export default router;
