jest.mock('dotenv', () => ({ config: jest.fn() }));

describe('env config', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('parses and exposes validated environment variables', async () => {
    process.env.DATABASE_URL = 'postgresql://user:pass@localhost:5432/db';
    process.env.JWT_ACCESS_SECRET = 'access';
    process.env.JWT_REFRESH_SECRET = 'refresh';
    process.env.PORT = '4001';
    process.env.USE_SQLITE_TEST_DB = 'true';

    const { env } = await import('../env');
    expect(env.PORT).toBe(4001);
    expect(env.DATABASE_URL).toContain('postgresql://');
    expect(env.USE_SQLITE_TEST_DB).toBe(true);
  });

  it('throws if variables are invalid', async () => {
    delete process.env.DATABASE_URL;
    delete process.env.JWT_ACCESS_SECRET;
    delete process.env.JWT_REFRESH_SECRET;

    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    await expect(import('../env')).rejects.toThrow('Invalid environment variables.');
    errorSpy.mockRestore();
  });

  it('accepts SQLite file paths for DATABASE_URL', async () => {
    process.env.DATABASE_URL = 'file:./tmp/db.sqlite';
    process.env.JWT_ACCESS_SECRET = 'access';
    process.env.JWT_REFRESH_SECRET = 'refresh';

    await expect(import('../env')).resolves.toBeTruthy();
  });
});
