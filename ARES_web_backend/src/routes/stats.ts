import { Router } from 'express';
import { prisma } from '../db';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/dashboard', async (_req, res) => {
  const [
    postCount,
    projectCount,
    completedProjectCount,
    inProgressProjectCount,
    todoProjectCount,
    userCount,
    groupCount,
  ] = await Promise.all([
    prisma.post.count(),
    prisma.project.count(),
    prisma.project.count({ where: { status: 'COMPLETED' } }),
    prisma.project.count({ where: { status: 'IN_PROGRESS' } }),
    prisma.project.count({ where: { status: 'TODO' } }),
    prisma.user.count(),
    prisma.group.count(),
  ]);

  const totalProjects = completedProjectCount + inProgressProjectCount + todoProjectCount;
  const projectPercent = totalProjects > 0
    ? Math.round((completedProjectCount / totalProjects) * 100)
    : 0;

  res.json({
    posts: postCount,
    projects: {
      total: totalProjects,
      completed: completedProjectCount,
      inProgress: inProgressProjectCount,
      todo: todoProjectCount,
      percent: projectPercent,
    },
    users: userCount,
    groups: groupCount,
  });
});

export default router;
