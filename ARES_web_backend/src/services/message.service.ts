import { prisma } from '../db';

export async function getMessages(params: {
  userId: string;
  page: number;
  limit: number;
  unread?: boolean;
}) {
  const { userId, page, limit, unread } = params;
  const where: any = {
    recipients: {
      some: {
        userId,
        ...(unread && { readAt: null }),
      },
    },
  };

  const [messages, total] = await Promise.all([
    prisma.message.findMany({
      where,
      include: {
        sender: { select: { id: true, nickname: true, avatarUrl: true } },
        recipients: { where: { userId }, select: { readAt: true, isPinned: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.message.count({ where }),
  ]);

  return { messages, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function sendMessage(data: {
  senderId: string;
  content: string;
  recipientIds?: string[];
  groupId?: string;
}) {
  const { senderId, content, recipientIds, groupId } = data;

  let targetUserIds: string[] = [];

  if (recipientIds && recipientIds.length > 0) {
    targetUserIds = recipientIds;
  } else if (groupId) {
    const users = await prisma.user.findMany({
      where: { groupId },
      select: { id: true },
    });
    targetUserIds = users.map((u: { id: string }) => u.id);
  }

  if (targetUserIds.length === 0) {
    throw new Error('未指定消息接收者');
  }

  return prisma.message.create({
    data: {
      senderId,
      content,
      recipients: {
        create: targetUserIds.map((userId) => ({ userId })),
      },
    },
    include: {
      sender: { select: { id: true, nickname: true } },
      recipients: { select: { userId: true } },
    },
  });
}

export async function markAsRead(messageId: string, userId: string) {
  return prisma.messageRecipient.updateMany({
    where: { messageId, userId },
    data: { readAt: new Date() },
  });
}

export async function markAllAsRead(userId: string) {
  return prisma.messageRecipient.updateMany({
    where: { userId, readAt: null },
    data: { readAt: new Date() },
  });
}

export async function togglePin(messageId: string, userId: string) {
  const recipient = await prisma.messageRecipient.findUnique({
    where: { messageId_userId: { messageId, userId } },
  });

  return prisma.messageRecipient.update({
    where: { messageId_userId: { messageId, userId } },
    data: { isPinned: !recipient?.isPinned },
  });
}

export async function deleteMessage(messageId: string) {
  return prisma.message.delete({ where: { id: messageId } });
}

export async function getUnreadCount(userId: string) {
  return prisma.messageRecipient.count({
    where: { userId, readAt: null },
  });
}
