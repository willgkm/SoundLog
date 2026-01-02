describe('TokenService', () => {
  const secrets = { accessSecret: 'access-secret', refreshSecret: 'refresh-secret' };
  const originalEnv = process.env;
  let TokenServiceClass: any;
  let service: any;

  beforeAll(async () => {
    process.env = {
      ...originalEnv,
      DATABASE_URL: 'postgresql://user:pass@localhost:5432/db',
      JWT_ACCESS_SECRET: 'test-access',
      JWT_REFRESH_SECRET: 'test-refresh',
    };
    ({ TokenService: TokenServiceClass } = await import('../TokenService'));
  });

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2024-01-01T00:00:00Z'));
    service = new TokenServiceClass(secrets);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('generates and verifies an access token with correct payload', () => {
    const payload = { sub: 'user-1', email: 'user@example.com' };
    const token = service.generateAccessToken(payload);
    const verified = service.verifyAccessToken(token);

    expect(verified.sub).toBe(payload.sub);
    expect(verified.email).toBe(payload.email);
  });

  it('generates refresh token with 7 day expiration and verifies it', () => {
    const payload = { sub: 'user-2', email: 'user2@example.com' };
    const { token, expiresAt } = service.generateRefreshToken(payload);
    const expectedExpiry = new Date('2024-01-08T00:00:00.000Z');
    expect(expiresAt.toISOString()).toBe(expectedExpiry.toISOString());

    const verified = service.verifyRefreshToken(token);
    expect(verified.sub).toBe(payload.sub);
  });

  it('hashes tokens using sha256', () => {
    const digest = service.hashToken('plain-token');
    expect(digest).toBe('23fb79e20d37abf2418d78115eb0cc8c74b52f4ed8b91dda7fc03a1d41fc15e3');
  });
});
