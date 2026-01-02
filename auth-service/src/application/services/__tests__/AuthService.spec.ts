import { AuthService } from '../AuthService';
import { IUserRepository, RefreshTokenRecord } from '../../../domain/repositories/IUserRepository';
import { User } from '../../../domain/entities/User';
import { TokenService } from '../TokenService';
import argon2 from 'argon2';

jest.mock('argon2', () => ({
  __esModule: true,
  default: {
    hash: jest.fn(),
    verify: jest.fn(),
  },
}));

const mockedArgon2 = argon2 as jest.Mocked<typeof argon2>;

const makeUser = (overrides: Partial<User> = {}): User => ({
  id: 'user-id',
  name: 'John Doe',
  email: 'john@example.com',
  passwordHash: 'hashed-password',
  createdAt: new Date('2024-01-01T00:00:00Z'),
  updatedAt: new Date('2024-01-01T00:00:00Z'),
  ...overrides,
});

const makeRefreshTokenRecord = (overrides: Partial<RefreshTokenRecord> = {}): RefreshTokenRecord => ({
  id: 'refresh-id',
  userId: 'user-id',
  tokenHash: 'stored-token-hash',
  expiresAt: new Date(Date.now() + 1000 * 60 * 60),
  revoked: false,
  createdAt: new Date('2024-01-01T00:00:00Z'),
  ...overrides,
});

describe('AuthService', () => {
  let userRepository: jest.Mocked<IUserRepository>;
  let tokenService: jest.Mocked<TokenService>;
  let authService: AuthService;

  beforeEach(() => {
    userRepository = {
      create: jest.fn(),
      findByEmail: jest.fn(),
      findById: jest.fn(),
      saveRefreshToken: jest.fn(),
      findRefreshTokenByHash: jest.fn(),
      revokeRefreshToken: jest.fn(),
      revokeRefreshTokensByUser: jest.fn(),
    } as jest.Mocked<IUserRepository>;

    tokenService = {
      generateAccessToken: jest.fn(),
      generateRefreshToken: jest.fn(),
      verifyAccessToken: jest.fn(),
      verifyRefreshToken: jest.fn(),
      hashToken: jest.fn(),
    } as unknown as jest.Mocked<TokenService>;

    authService = new AuthService(userRepository, tokenService);
    jest.clearAllMocks();
  });

  it('registers a new user and returns access/refresh tokens', async () => {
    const user = makeUser();
    userRepository.findByEmail.mockResolvedValue(null);
    mockedArgon2.hash.mockResolvedValue('new-hash');
    userRepository.create.mockResolvedValue({ ...user, passwordHash: 'new-hash' });

    const expiresAt = new Date('2024-01-02T00:00:00Z');
    tokenService.generateAccessToken.mockReturnValue('access-token');
    tokenService.generateRefreshToken.mockReturnValue({ token: 'refresh-token', expiresAt });
    tokenService.hashToken.mockReturnValue('refresh-token-hash');
    userRepository.saveRefreshToken.mockResolvedValue(
      makeRefreshTokenRecord({ userId: user.id, tokenHash: 'refresh-token-hash', expiresAt }),
    );

    const result = await authService.register({ name: user.name, email: user.email, password: 'secret123' });

    expect(userRepository.create).toHaveBeenCalledWith({
      name: user.name,
      email: user.email,
      passwordHash: 'new-hash',
    });
    expect(userRepository.saveRefreshToken).toHaveBeenCalledWith({
      userId: user.id,
      tokenHash: 'refresh-token-hash',
      expiresAt,
    });
    expect(result).toEqual({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    });
  });

  it('throws when trying to register an email that already exists', async () => {
    userRepository.findByEmail.mockResolvedValue(makeUser());

    await expect(
      authService.register({ name: 'John', email: 'john@example.com', password: 'secret123' }),
    ).rejects.toThrow('Email already registered');
    expect(userRepository.create).not.toHaveBeenCalled();
  });

  it('logs in a user with valid credentials', async () => {
    const user = makeUser();
    userRepository.findByEmail.mockResolvedValue(user);
    mockedArgon2.verify.mockResolvedValue(true);

    tokenService.generateAccessToken.mockReturnValue('access-token');
    const expiresAt = new Date('2024-01-02T00:00:00Z');
    tokenService.generateRefreshToken.mockReturnValue({ token: 'refresh-token', expiresAt });
    tokenService.hashToken.mockReturnValue('refresh-token-hash');
    userRepository.saveRefreshToken.mockResolvedValue(
      makeRefreshTokenRecord({ userId: user.id, tokenHash: 'refresh-token-hash', expiresAt }),
    );

    const result = await authService.login({ email: user.email, password: 'secret123' });

    expect(mockedArgon2.verify).toHaveBeenCalledWith(user.passwordHash, 'secret123');
    expect(result.accessToken).toBe('access-token');
    expect(result.refreshToken).toBe('refresh-token');
  });

  it('rejects login when password is invalid', async () => {
    userRepository.findByEmail.mockResolvedValue(makeUser());
    mockedArgon2.verify.mockResolvedValue(false);

    await expect(authService.login({ email: 'john@example.com', password: 'wrong' })).rejects.toThrow(
      'Invalid credentials',
    );
  });

  it('rejects login when user does not exist', async () => {
    userRepository.findByEmail.mockResolvedValue(null);

    await expect(authService.login({ email: 'missing@example.com', password: 'irrelevant' })).rejects.toThrow(
      'Invalid credentials',
    );
  });

  it('refreshes tokens when refresh token is valid', async () => {
    const user = makeUser();
    const storedToken = makeRefreshTokenRecord({ userId: user.id });
    const expiresAt = new Date('2024-01-02T00:00:00Z');

    tokenService.verifyRefreshToken.mockReturnValue({ sub: user.id, email: user.email } as any);
    tokenService.hashToken.mockReturnValueOnce('stored-token-hash').mockReturnValueOnce('new-refresh-hash');
    userRepository.findRefreshTokenByHash.mockResolvedValue(storedToken);
    userRepository.findById.mockResolvedValue(user);
    userRepository.revokeRefreshToken.mockResolvedValue();

    tokenService.generateAccessToken.mockReturnValue('new-access-token');
    tokenService.generateRefreshToken.mockReturnValue({ token: 'new-refresh-token', expiresAt });
    userRepository.saveRefreshToken.mockResolvedValue(
      makeRefreshTokenRecord({ id: 'new-refresh-id', userId: user.id, tokenHash: 'new-refresh-hash', expiresAt }),
    );

    const result = await authService.refresh('existing-refresh-token');

    expect(tokenService.verifyRefreshToken).toHaveBeenCalledWith('existing-refresh-token');
    expect(userRepository.revokeRefreshToken).toHaveBeenCalledWith(storedToken.id);
    expect(userRepository.saveRefreshToken).toHaveBeenCalledWith({
      userId: user.id,
      tokenHash: 'new-refresh-hash',
      expiresAt,
    });
    expect(result.accessToken).toBe('new-access-token');
    expect(result.refreshToken).toBe('new-refresh-token');
  });

  it('rejects refresh when refresh token belongs to another user', async () => {
    const storedToken = makeRefreshTokenRecord({ userId: 'other-user' });
    tokenService.verifyRefreshToken.mockReturnValue({ sub: 'user-id', email: 'john@example.com' } as any);
    tokenService.hashToken.mockReturnValue('stored-token-hash');
    userRepository.findRefreshTokenByHash.mockResolvedValue(storedToken);

    await expect(authService.refresh('invalid-refresh-token')).rejects.toThrow('Invalid refresh token');
    expect(userRepository.revokeRefreshToken).toHaveBeenCalledWith(storedToken.id);
  });

  it('rejects refresh when token is missing or revoked', async () => {
    tokenService.verifyRefreshToken.mockReturnValue({ sub: 'user-id', email: 'john@example.com' } as any);
    tokenService.hashToken.mockReturnValue('hash');
    userRepository.findRefreshTokenByHash.mockResolvedValue(null);

    await expect(authService.refresh('missing-token')).rejects.toThrow('Invalid refresh token');

    const revokedToken = makeRefreshTokenRecord({ revoked: true });
    userRepository.findRefreshTokenByHash.mockResolvedValue(revokedToken);

    await expect(authService.refresh('revoked-token')).rejects.toThrow('Invalid refresh token');
  });

  it('rejects refresh when token is expired', async () => {
    const expiredToken = makeRefreshTokenRecord({ expiresAt: new Date('2020-01-01T00:00:00Z') });
    tokenService.verifyRefreshToken.mockReturnValue({ sub: expiredToken.userId, email: 'john@example.com' } as any);
    tokenService.hashToken.mockReturnValue('hash');
    userRepository.findRefreshTokenByHash.mockResolvedValue(expiredToken);

    await expect(authService.refresh('expired-token')).rejects.toThrow('Refresh token expired');
    expect(userRepository.revokeRefreshToken).toHaveBeenCalledWith(expiredToken.id);
  });

  it('rejects refresh when user no longer exists', async () => {
    const storedToken = makeRefreshTokenRecord();
    tokenService.verifyRefreshToken.mockReturnValue({ sub: storedToken.userId, email: 'john@example.com' } as any);
    tokenService.hashToken.mockReturnValue('hash');
    userRepository.findRefreshTokenByHash.mockResolvedValue(storedToken);
    userRepository.findById.mockResolvedValue(null);

    await expect(authService.refresh('token')).rejects.toThrow('User no longer exists');
    expect(userRepository.revokeRefreshToken).toHaveBeenCalledWith(storedToken.id);
  });

  it('revokes refresh token on logout when present', async () => {
    const storedToken = makeRefreshTokenRecord();
    tokenService.hashToken.mockReturnValue('stored-token-hash');
    userRepository.findRefreshTokenByHash.mockResolvedValue(storedToken);

    await authService.logout('refresh-token');

    expect(userRepository.revokeRefreshToken).toHaveBeenCalledWith(storedToken.id);
  });

  it('returns sanitized user profile', async () => {
    const user = makeUser();
    userRepository.findById.mockResolvedValue(user);

    const result = await authService.getUserProfile(user.id);

    expect(result).toEqual({
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });
  });

  it('throws when requesting profile for unknown user', async () => {
    userRepository.findById.mockResolvedValue(null);

    await expect(authService.getUserProfile('missing')).rejects.toThrow('User not found');
  });
});
