import { RefreshToken, User as PrismaUser } from '@prisma/client';
import { IUserRepository, CreateUserDTO, SaveRefreshTokenDTO, RefreshTokenRecord } from '../../domain/repositories/IUserRepository';
import { User } from '../../domain/entities/User';
import { prisma } from '../db/prisma';

export class UserRepository implements IUserRepository {
  async create(data: CreateUserDTO): Promise<User> {
    const user = await prisma.user.create({ data });
    return this.toDomainUser(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await prisma.user.findUnique({ where: { email } });
    return user ? this.toDomainUser(user) : null;
  }

  async findById(id: string): Promise<User | null> {
    const user = await prisma.user.findUnique({ where: { id } });
    return user ? this.toDomainUser(user) : null;
  }

  async saveRefreshToken(data: SaveRefreshTokenDTO): Promise<RefreshTokenRecord> {
    const token = await prisma.refreshToken.create({
      data: {
        userId: data.userId,
        tokenHash: data.tokenHash,
        expiresAt: data.expiresAt,
      },
    });
    return this.toRefreshTokenRecord(token);
  }

  async findRefreshTokenByHash(tokenHash: string): Promise<RefreshTokenRecord | null> {
    const token = await prisma.refreshToken.findFirst({ where: { tokenHash } });
    return token ? this.toRefreshTokenRecord(token) : null;
  }

  async revokeRefreshToken(id: string): Promise<void> {
    await prisma.refreshToken.update({ where: { id }, data: { revoked: true } });
  }

  async revokeRefreshTokensByUser(userId: string): Promise<void> {
    await prisma.refreshToken.updateMany({ where: { userId, revoked: false }, data: { revoked: true } });
  }

  private toDomainUser(user: PrismaUser): User {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      passwordHash: user.passwordHash,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  private toRefreshTokenRecord(token: RefreshToken): RefreshTokenRecord {
    return {
      id: token.id,
      userId: token.userId,
      tokenHash: token.tokenHash,
      expiresAt: token.expiresAt,
      revoked: token.revoked,
      createdAt: token.createdAt,
    };
  }
}
