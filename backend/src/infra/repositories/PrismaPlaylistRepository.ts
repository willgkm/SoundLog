import { prisma } from '../db/prisma';
import { IPlaylistRepository } from '../../domain/repositories/IPlaylistRepository';

export class PrismaPlaylistRepository implements IPlaylistRepository {
  countByUser(userId: string): Promise<number> {
    return prisma.playlist.count({ where: { userId } });
  }
}
