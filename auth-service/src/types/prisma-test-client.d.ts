declare module '@prisma/test-client' {
  import { PrismaClient as DefaultPrismaClient } from '@prisma/client';

  export class PrismaClient extends DefaultPrismaClient {}
}
