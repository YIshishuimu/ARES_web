import { prisma } from '../db';

export async function getPosts(params: {
  page: number;
  limit: number;
  q?: string;
  groupId?: string;
  projectId?: string;
}) {
  const { page, limit, q, groupId, projectId } = params;
  const where: any = {};

  if (groupId) where.groupId = groupId;
  if (projectId) where.projectId = projectId;
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { summary: { contains: q } },
      { content: { contains: q } },
      { author: { nickname: { contains: q } } },
    ];
  }

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      include: {
        author: { select: { id: true, nickname: true } },
        group: { select: { id: true, name: true } },
        project: { select: { id: true, label: true } },
        _count: { select: { attachments: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.post.count({ where }),
  ]);

  return { posts, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function getPostById(postId: string) {
  return prisma.post.findUnique({
    where: { id: postId },
    include: {
      author: { select: { id: true, nickname: true } },
      group: { select: { id: true, name: true } },
      project: { select: { id: true, label: true } },
      attachments: true,
    },
  });
}

export async function createPost(data: {
  title: string;
  content: string;
  summary: string;
  authorId: string;
  groupId?: string;
  projectId?: string;
  repoUrl?: string;
}) {
  return prisma.post.create({
    data,
    include: {
      author: { select: { id: true, nickname: true } },
      group: { select: { id: true, name: true } },
      project: { select: { id: true, label: true } },
    },
  });
}

export async function updatePost(postId: string, data: {
  title?: string;
  content?: string;
  summary?: string;
}) {
  return prisma.post.update({
    where: { id: postId },
    data,
    include: {
      author: { select: { id: true, nickname: true } },
      attachments: true,
    },
  });
}

export async function deletePost(postId: string) {
  return prisma.post.delete({ where: { id: postId } });
}

export async function addAttachment(postId: string, file: {
  fileName: string;
  fileSize: number;
  mimeType: string;
  storageKey: string;
}) {
  return prisma.attachment.create({
    data: { postId, ...file },
  });
}

export async function deleteAttachment(attachmentId: string) {
  return prisma.attachment.delete({ where: { id: attachmentId } });
}
