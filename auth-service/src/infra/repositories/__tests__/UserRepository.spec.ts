import { UserRepository } from '../UserRepository';

type PrismaMock = {
  user: {
    create: jest.Mock;
    findUnique: jest.Mock;
  };
  refreshToken: {
    create: jest.Mock;
    findFirst: jest.Mock;
    update: jest.Mock;
    updateMany: jest.Mock;
  };
};

const createPrismaMock = (): PrismaMock => ({
  user: {
    create: jest.fn(),
    findUnique: jest.fn(),
  },
  refreshToken: {
    create: jest.fn(),
    findFirst: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  },
});

let prismaMock: PrismaMock = createPrismaMock();

jest.mock('../../db/prisma', () => ({
  get prisma() {
    return prismaMock;
  },
}));

describe('UserRepository', () => {
  const baseUser = {
    id: 'user-id',
    name: 'John',
    email: 'john@example.com',
    passwordHash: 'hash',
    createdAt: new Date('2024-01-01T00:00:00Z'),
    updatedAt: new Date('2024-01-01T00:00:00Z'),
  };

  const baseToken = {
    id: 'token-id',
    userId: 'user-id',
    tokenHash: 'hash',
    expiresAt: new Date('2024-01-02T00:00:00Z'),
    revoked: false,
    createdAt: new Date('2024-01-01T00:00:00Z'),
  };

  let repository: UserRepository;

beforeEach(() => {
  prismaMock = createPrismaMock();
  jest.clearAllMocks();
  repository = new UserRepository();
});

  it('creates and maps a user', async () => {
    prismaMock.user.create.mockResolvedValue(baseUser);

    const created = await repository.create({
      name: baseUser.name,
      email: baseUser.email,
      passwordHash: baseUser.passwordHash,
    });

    expect(prismaMock.user.create).toHaveBeenCalledWith({ data: {
      name: baseUser.name,
      email: baseUser.email,
      passwordHash: baseUser.passwordHash,
    } });
    expect(created).toEqual(baseUser);
  });

  it('finds user by email and id, returning null if absent', async () => {
    prismaMock.user.findUnique
      .mockResolvedValueOnce(baseUser)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(baseUser)
      .mockResolvedValueOnce(null);

    await expect(repository.findByEmail(baseUser.email)).resolves.toEqual(baseUser);
    await expect(repository.findByEmail('missing@example.com')).resolves.toBeNull();
    await expect(repository.findById(baseUser.id)).resolves.toEqual(baseUser);
    await expect(repository.findById('missing')).resolves.toBeNull();
  });

  it('persists refresh tokens and maps responses', async () => {
    prismaMock.refreshToken.create.mockResolvedValue(baseToken);
    const saved = await repository.saveRefreshToken({
      userId: baseToken.userId,
      tokenHash: baseToken.tokenHash,
      expiresAt: baseToken.expiresAt,
    });

    expect(prismaMock.refreshToken.create).toHaveBeenCalledWith({
      data: {
        userId: baseToken.userId,
        tokenHash: baseToken.tokenHash,
        expiresAt: baseToken.expiresAt,
      },
    });
    expect(saved).toEqual(baseToken);
  });

  it('finds refresh token by hash and returns null when missing', async () => {
    prismaMock.refreshToken.findFirst.mockResolvedValueOnce(baseToken).mockResolvedValueOnce(null);

    await expect(repository.findRefreshTokenByHash('hash')).resolves.toEqual(baseToken);
    await expect(repository.findRefreshTokenByHash('missing')).resolves.toBeNull();
  });

  it('revokes tokens individually and per user', async () => {
    await repository.revokeRefreshToken('token-id');
    await repository.revokeRefreshTokensByUser('user-id');

    expect(prismaMock.refreshToken.update).toHaveBeenCalledWith({ where: { id: 'token-id' }, data: { revoked: true } });
    expect(prismaMock.refreshToken.updateMany).toHaveBeenCalledWith({
      where: { userId: 'user-id', revoked: false },
      data: { revoked: true },
    });
  });
});
