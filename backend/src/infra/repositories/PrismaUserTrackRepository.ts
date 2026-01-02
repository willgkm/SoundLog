import { Prisma, UserTrack as PrismaUserTrackModel, TrackStatus as PrismaTrackStatus } from '@prisma/client';
import { prisma } from '../db/prisma';
import {
  IUserTrackRepository,
  ListUserTracksParams,
  ListUserTracksResult,
  UserTrack,
  UserTrackListItem
} from '../../domain/repositories/IUserTrackRepository';
import { TrackStatus } from '../../domain/value-objects/TrackStatus';

export class PrismaUserTrackRepository implements IUserTrackRepository {
  async findByUserAndTrack(userId: string, trackId: string): Promise<UserTrack | null> {
    const record = await prisma.userTrack.findUnique({ where: { userId_trackId: { userId, trackId } } });
    return record ? this.toDomain(record) : null;
  }

  async create(data: { userId: string; trackId: string; status: TrackStatus; sourceProvider: string }): Promise<UserTrack> {
    const created = await prisma.userTrack.create({
      data: {
        userId: data.userId,
        trackId: data.trackId,
        status: data.status as PrismaTrackStatus,
        sourceProvider: data.sourceProvider
      }
    });

    return this.toDomain(created);
  }

  async updateStatus(id: string, status: TrackStatus, sourceProvider?: string): Promise<UserTrack> {
    const updated = await prisma.userTrack.update({
      where: { id },
      data: {
        status: status as PrismaTrackStatus,
        ...(sourceProvider ? { sourceProvider } : {})
      }
    });

    return this.toDomain(updated);
  }

  async listByUser(params: ListUserTracksParams): Promise<ListUserTracksResult> {
    const where = {
      userId: params.userId,
      ...(params.status ? { status: params.status } : {})
    };

    const [items, total] = await prisma.$transaction([
      prisma.userTrack.findMany({
        where,
        include: {
          track: {
            include: {
              artist: true,
              album: true
            }
          }
        },
        skip: (params.page - 1) * params.pageSize,
        take: params.pageSize,
        orderBy: { lastUpdatedAt: 'desc' }
      }),
      prisma.userTrack.count({ where })
    ]);

    const data: UserTrackListItem[] = items.map((item) => ({
      trackId: item.trackId,
      trackName: item.track.name,
      artistName: item.track.artist?.name ?? null,
      albumName: item.track.album?.name ?? null,
      status: item.status as TrackStatus,
      sourceProvider: item.sourceProvider
    }));

    return { data, total, page: params.page, pageSize: params.pageSize };
  }

  countTotalByUser(userId: string): Promise<number> {
    return prisma.userTrack.count({ where: { userId } });
  }

  async countByStatus(userId: string): Promise<Record<TrackStatus, number>> {
    const grouped = await prisma.userTrack.groupBy({
      by: ['status'],
      where: { userId },
      _count: { _all: true }
    });

    const base = Object.values(TrackStatus).reduce((acc, status) => {
      acc[status] = 0;
      return acc;
    }, {} as Record<TrackStatus, number>);

    for (const row of grouped) {
      const status = row.status as TrackStatus;
      base[status] = row._count._all;
    }

    return base;
  }

  async topArtistsByTrackCount(userId: string, limit: number): Promise<Array<{ artistName: string; trackCount: number }>> {
    const userTracks = await prisma.userTrack.findMany({
      where: { userId },
      include: { track: { include: { artist: true } } }
    });

    const accumulator = new Map<string, { artistName: string; trackCount: number }>();

    for (const item of userTracks) {
      const artistName = item.track.artist?.name;
      if (!artistName) continue;
      const current = accumulator.get(artistName) ?? { artistName, trackCount: 0 };
      current.trackCount += 1;
      accumulator.set(artistName, current);
    }

    return Array.from(accumulator.values())
      .sort((a, b) => b.trackCount - a.trackCount)
      .slice(0, limit);
  }

  private toDomain(record: PrismaUserTrackModel): UserTrack {
    return {
      id: record.id,
      userId: record.userId,
      trackId: record.trackId,
      status: record.status as TrackStatus,
      sourceProvider: record.sourceProvider,
      firstSeenAt: record.firstSeenAt,
      lastUpdatedAt: record.lastUpdatedAt
    };
  }
}
