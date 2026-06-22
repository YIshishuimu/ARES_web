import { Request } from 'express';

export interface JwtPayload {
  userId: string;
  studentId: string;
  role: string;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export interface PaginationQuery {
  page?: string;
  limit?: string;
  q?: string;
  groupId?: string;
  projectId?: string;
}
