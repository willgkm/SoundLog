import { prisma } from '../db/prisma';
import { ISpotifyAccountRepository, SpotifyAccount } from '../../domain/repositories/ISpotifyAccountRepository';

export class PrismaSpotifyAccountRepository implements ISpotifyAccountRepository {
  findByUserId(userId: string): Promise<SpotifyAccount | null> {
    return prisma.spotifyAccount.findUnique({ where: { userId } });
  }

  upsertTokens(params: {
    userId: string;
    accessToken: string;
    refreshToken: string;
    expiresAt: Date;
    scope: string;
    tokenType: string;
  }): Promise<SpotifyAccount> {
    return prisma.spotifyAccount.upsert({
      where: { userId: params.userId },
      update: {
        accessToken: params.accessToken,
        refreshToken: params.refreshToken,
        expiresAt: params.expiresAt,
        scope: params.scope,
        tokenType: params.tokenType
      },
      create: {
        userId: params.userId,
        accessToken: params.accessToken,
        refreshToken: params.refreshToken,
        expiresAt: params.expiresAt,
        scope: params.scope,
        tokenType: params.tokenType
      }
    });
  }

  updateAccessToken(params: {
    userId: string;
    accessToken: string;
    expiresAt: Date;
    refreshToken?: string;
    scope?: string;
    tokenType?: string;
  }): Promise<SpotifyAccount> {
    return prisma.spotifyAccount.update({
      where: { userId: params.userId },
      data: {
        accessToken: params.accessToken,
        expiresAt: params.expiresAt,
        ...(params.refreshToken ? { refreshToken: params.refreshToken } : {}),
        ...(params.scope ? { scope: params.scope } : {}),
        ...(params.tokenType ? { tokenType: params.tokenType } : {})
      }
    });
  }
}
