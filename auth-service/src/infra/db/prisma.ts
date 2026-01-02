import { PrismaClient as DefaultPrismaClient } from '@prisma/client';

type PrismaClientType = DefaultPrismaClient;

const shouldUseSqliteTestDb = process.env.NODE_ENV === 'test' && process.env.USE_SQLITE_TEST_DB === 'true';
let hasLoggedTestFallback = false;

const buildPrismaClient = (): PrismaClientType => {
  if (!shouldUseSqliteTestDb) {
    return new DefaultPrismaClient();
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { PrismaClient: TestPrismaClient } = require('@prisma/test-client');
    return new TestPrismaClient();
  } catch (error) {
    if (!hasLoggedTestFallback) {
      console.warn('SQLite test client not generated; falling back to default PrismaClient.');
      hasLoggedTestFallback = true;
    }
    return new DefaultPrismaClient();
  }
};

export const prisma = buildPrismaClient();
