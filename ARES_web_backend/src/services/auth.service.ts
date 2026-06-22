import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../db';
import { config } from '../config';

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

function generateTokens(userId: string, studentId: string, role: string) {
  const accessToken = jwt.sign({ userId, studentId, role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn as any,
  });
  const refreshToken = jwt.sign({ userId }, config.jwtSecret, {
    expiresIn: config.jwtRefreshExpiresIn as any,
  });
  return { accessToken, refreshToken };
}

export async function register(data: {
  studentId: string;
  password: string;
  nickname: string;
}) {
  const existing = await prisma.user.findUnique({ where: { studentId: data.studentId } });
  if (existing) throw new Error('账号已存在');

  const hashed = await hashPassword(data.password);
  const user = await prisma.user.create({
    data: {
      studentId: data.studentId,
      password: hashed,
      nickname: data.nickname,
    },
  });

  const tokens = generateTokens(user.id, user.studentId, user.role);
  return {
    user: { id: user.id, studentId: user.studentId, nickname: user.nickname, role: user.role, groupId: user.groupId },
    ...tokens,
  };
}

export async function login(studentId: string, password: string) {
  const user = await prisma.user.findUnique({ where: { studentId } });
  if (!user) throw new Error('账号或密码错误');

  const valid = await verifyPassword(password, user.password);
  if (!valid) throw new Error('账号或密码错误');

  const tokens = generateTokens(user.id, user.studentId, user.role);
  return {
    user: { id: user.id, studentId: user.studentId, nickname: user.nickname, role: user.role, groupId: user.groupId },
    ...tokens,
  };
}

export async function getUserById(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    include: { group: true },
  });
}

export async function updateUser(userId: string, data: {
  nickname?: string;
  password?: string;
  groupId?: string;
}) {
  const update: any = { ...data };
  if (data.password) {
    update.password = await hashPassword(data.password);
  }
  return prisma.user.update({ where: { id: userId }, data: update });
}
