import { prisma } from '../db';

export async function getUsers(params: {
  page: number;
  limit: number;
  q?: string;
  groupId?: string;
  role?: string;
}) {
  const { page, limit, q, groupId, role } = params;
  const where: any = {};

  if (groupId) where.groupId = groupId;
  if (role) where.role = role;
  if (q) {
    where.OR = [
      { nickname: { contains: q } },
      { studentId: { contains: q } },
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        studentId: true,
        nickname: true,
        role: true,
        groupId: true,
        avatarUrl: true,
        group: { select: { id: true, name: true } },
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  return { users, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function getUserById(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      studentId: true,
      nickname: true,
      role: true,
      groupId: true,
      avatarUrl: true,
      group: { select: { id: true, name: true } },
      createdAt: true,
      _count: { select: { posts: true } },
    },
  });
}

export async function updateUserRole(userId: string, role: string) {
  return prisma.user.update({
    where: { id: userId },
    data: { role: role as any },
    select: { id: true, nickname: true, role: true },
  });
}
