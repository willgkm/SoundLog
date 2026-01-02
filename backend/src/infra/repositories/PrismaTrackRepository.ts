import { prisma } from '../db/prisma';
import { ITrackRepository, SpotifyTrackPayload } from '../../domain/repositories/ITrackRepository';
import { Track } from '../../domain/entities/Track';

export class PrismaTrackRepository implements ITrackRepository {
  async findById(id: string): Promise<Track | null> {
    return prisma.track.findUnique({ where: { id } });
  }

  async findBySpotifyId(spotifyId: string): Promise<Track | null> {
    return prisma.track.findUnique({ where: { spotifyId } });
  }

  async upsertFromSpotify(payload: SpotifyTrackPayload): Promise<Track> {
    const artistRecord = payload.artist
      ? await this.upsertArtist(payload.artist.name, payload.artist.spotifyId ?? undefined)
      : null;

    const albumRecord = payload.album
      ? await this.upsertAlbum(payload.album.name, payload.album.spotifyId ?? undefined, payload.album.releaseYear, artistRecord?.id)
      : null;

    if (payload.spotifyId) {
      return prisma.track.upsert({
        where: { spotifyId: payload.spotifyId },
        update: {
          name: payload.name,
          durationMs: payload.durationMs ?? null,
          artistId: artistRecord?.id ?? null,
          albumId: albumRecord?.id ?? null
        },
        create: {
          name: payload.name,
          spotifyId: payload.spotifyId,
          durationMs: payload.durationMs ?? null,
          artistId: artistRecord?.id ?? null,
          albumId: albumRecord?.id ?? null
        }
      });
    }

    return prisma.track.create({
      data: {
        name: payload.name,
        durationMs: payload.durationMs ?? null,
        artistId: artistRecord?.id ?? null,
        albumId: albumRecord?.id ?? null
      }
    });
  }

  private async upsertArtist(name: string, spotifyId?: string): Promise<{ id: string }> {
    if (spotifyId) {
      return prisma.artist.upsert({
        where: { spotifyId },
        update: { name },
        create: { name, spotifyId }
      });
    }

    return prisma.artist.create({ data: { name } });
  }

  private async upsertAlbum(name: string, spotifyId?: string, releaseYear?: number | null, artistId?: string): Promise<{ id: string }> {
    if (spotifyId) {
      return prisma.album.upsert({
        where: { spotifyId },
        update: { name, releaseYear: releaseYear ?? null, artistId: artistId ?? null },
        create: { name, spotifyId, releaseYear: releaseYear ?? null, artistId: artistId ?? null }
      });
    }

    return prisma.album.create({
      data: {
        name,
        releaseYear: releaseYear ?? null,
        artistId: artistId ?? null
      }
    });
  }
}
