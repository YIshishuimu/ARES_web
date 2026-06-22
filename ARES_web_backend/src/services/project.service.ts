import { prisma } from '../db';

export async function getProjectsByGroup(groupId?: string) {
  const where = groupId ? { groupId } : {};
  const projects = await prisma.project.findMany({
    where: { ...where, parentId: null },
    include: {
      children: {
        include: {
          assignees: { include: { user: { select: { id: true, nickname: true } } } },
        },
        orderBy: { sortOrder: 'asc' },
      },
      assignees: { include: { user: { select: { id: true, nickname: true } } } },
    },
    orderBy: { sortOrder: 'asc' },
  });
  return projects;
}

export async function createProject(data: {
  groupId: string;
  parentId?: string;
  label: string;
  status?: string;
  isLarge?: boolean;
  assigneeIds?: string[];
}) {
  return prisma.project.create({
    data: {
      groupId: data.groupId,
      parentId: data.parentId || null,
      label: data.label,
      status: (data.status as any) || 'TODO',
      isLarge: data.isLarge ?? true,
      assignees: data.assigneeIds?.length
        ? { create: data.assigneeIds.map((userId) => ({ userId })) }
        : undefined,
    },
    include: { assignees: { include: { user: { select: { id: true, nickname: true } } } } },
  });
}

export async function updateProject(projectId: string, data: {
  label?: string;
  status?: string;
  assigneeIds?: string[];
}) {
  if (data.assigneeIds !== undefined) {
    await prisma.projectAssignee.deleteMany({ where: { projectId } });
  }

  return prisma.project.update({
    where: { id: projectId },
    data: {
      ...(data.label && { label: data.label }),
      ...(data.status && { status: data.status as any }),
      ...(data.assigneeIds !== undefined && {
        assignees: { create: data.assigneeIds.map((userId) => ({ userId })) },
      }),
    },
    include: { assignees: { include: { user: { select: { id: true, nickname: true } } } } },
  });
}

export async function deleteProject(projectId: string) {
  return prisma.project.delete({ where: { id: projectId } });
}
