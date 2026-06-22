declare module '@prisma/client' {
  import { PrismaClient as PC } from '@prisma/client/index';
  export const PrismaClient: typeof PC;
  export * from '@prisma/client/index';
}
