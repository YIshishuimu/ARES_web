import { Router } from 'express';
import authRoutes from './auth';
import groupRoutes from './groups';
import projectRoutes from './projects';
import postRoutes from './posts';
import messageRoutes from './messages';
import userRoutes from './users';
import statsRoutes from './stats';

const router = Router();

router.use('/auth', authRoutes);
router.use('/groups', groupRoutes);
router.use('/projects', projectRoutes);
router.use('/posts', postRoutes);
router.use('/messages', messageRoutes);
router.use('/users', userRoutes);
router.use('/stats', statsRoutes);

export default router;
