describe('Prisma client singleton', () => {
  afterEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
  });

  it('instantiates PrismaClient exactly once', async () => {
    const prismaInstance = { $disconnect: jest.fn() } as const;
    const PrismaClientMock = jest.fn(() => prismaInstance);

    jest.doMock('@prisma/client', () => ({
      PrismaClient: PrismaClientMock,
    }));

    const { prisma } = await import('../prisma');

    expect(PrismaClientMock).toHaveBeenCalledTimes(1);
    expect(prisma).toBe(prismaInstance);
  });
});
