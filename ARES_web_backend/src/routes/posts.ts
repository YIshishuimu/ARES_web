import { Router } from 'express';
import { z } from 'zod';
import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import * as postService from '../services/post.service';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { AuthRequest } from '../types';
import { config } from '../config';

const router = Router();
router.use(authenticate);

const upload = multer({
  storage: multer.diskStorage({
    destination: config.uploadDir,
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: { fileSize: config.maxFileSize },
});

const createSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1),
  summary: z.string().max(300).optional(),
  groupId: z.string().uuid().optional(),
  projectId: z.string().uuid().optional(),
  repoUrl: z.string().url().optional(),
});

const updateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.string().min(1).optional(),
  summary: z.string().max(300).optional(),
});

router.get('/', async (req, res, next) => {
  const { page = '1', limit = '20', q, groupId, projectId } = req.query as Record<string, string>;
  const result = await postService.getPosts({
    page: parseInt(page, 10),
    limit: Math.min(parseInt(limit, 10), 50),
    q,
    groupId,
    projectId,
  });
  res.json(result);
});

router.get('/:id', async (req, res, next) => {
  const post = await postService.getPostById(req.params.id);
  if (!post) return res.status(404).json({ error: '帖子不存在' });
  res.json(post);
});

router.post('/', validate(createSchema), async (req: AuthRequest, res, next) => {
  const post = await postService.createPost({
    ...req.body,
    summary: req.body.summary || req.body.content.slice(0, 200),
    authorId: req.user!.userId,
  });
  res.status(201).json(post);
});

router.put('/:id', validate(updateSchema), async (req: AuthRequest, res, next) => {
  const post = await postService.getPostById(req.params.id);
  if (!post) return res.status(404).json({ error: '帖子不存在' });
  if (post.authorId !== req.user!.userId && !['LEADER', 'ADMIN'].includes(req.user!.role)) {
    return res.status(403).json({ error: '无权编辑此帖子' });
  }
  const updated = await postService.updatePost(req.params.id, req.body);
  res.json(updated);
});

router.delete('/:id', async (req: AuthRequest, res, next) => {
  const post = await postService.getPostById(req.params.id);
  if (!post) return res.status(404).json({ error: '帖子不存在' });
  if (post.authorId !== req.user!.userId && !['LEADER', 'ADMIN'].includes(req.user!.role)) {
    return res.status(403).json({ error: '无权删除此帖子' });
  }
  await postService.deletePost(req.params.id);
  res.json({ success: true });
});

router.post('/:id/attachments', upload.array('files', 10), async (req, res, next) => {
  const files = req.files as Express.Multer.File[];
  const attachments = await Promise.all(
    files.map((f) =>
      postService.addAttachment(req.params.id, {
        fileName: f.originalname,
        fileSize: f.size,
        mimeType: f.mimetype,
        storageKey: f.filename,
      })
    )
  );
  res.status(201).json(attachments);
});

router.delete('/:id/attachments/:attachmentId', async (req: AuthRequest, res, next) => {
  const post = await postService.getPostById(req.params.id);
  if (!post) return res.status(404).json({ error: '帖子不存在' });
  if (post.authorId !== req.user!.userId && !['LEADER', 'ADMIN'].includes(req.user!.role)) {
    return res.status(403).json({ error: '无权操作' });
  }
  await postService.deleteAttachment(req.params.attachmentId);
  res.json({ success: true });
});

export default router;
