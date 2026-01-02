import { config } from 'dotenv';
import { mkdirSync } from 'fs';
import path from 'path';

const envFile = process.env.NODE_ENV === 'test' ? '.env.test' : '.env';
config({ path: envFile });

if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = 'test';
}

if (process.env.NODE_ENV === 'test' && !process.env.USE_SQLITE_TEST_DB) {
  process.env.USE_SQLITE_TEST_DB = 'true';
}

const ensureSqliteDirectory = () => {
  const url = process.env.DATABASE_URL;
  if (!url || !url.startsWith('file:')) {
    return;
  }

  const relativePath = url.replace('file:', '');
  const absolutePath = path.isAbsolute(relativePath) ? relativePath : path.join(process.cwd(), relativePath);
  const dir = path.dirname(absolutePath);
  mkdirSync(dir, { recursive: true });
};

ensureSqliteDirectory();
