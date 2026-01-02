import { spotifyConfig } from '../../config/spotify';
import { ITrackRepository } from '../../domain/repositories/ITrackRepository';
import { IUserTrackRepository } from '../../domain/repositories/IUserTrackRepository';
import { TrackStatus } from '../../domain/value-objects/TrackStatus';
import { SpotifyApiService } from '../spotify/SpotifyApiService';

interface SyncSpotifyLibraryInput {
  userId: string;
}

export class SyncSpotifyLibraryService {
  constructor(
    private spotifyApiService: SpotifyApiService,
    private trackRepository: ITrackRepository,
    private userTrackRepository: IUserTrackRepository
  ) {}

  async execute({ userId }: SyncSpotifyLibraryInput) {
    const batchLimit = 50;
    const maxToSync = spotifyConfig.syncLimit;
    let offset = 0;
    let processed = 0;
    let created = 0;
    let updated = 0;

    while (processed < maxToSync) {
      const limit = Math.min(batchLimit, maxToSync - processed);
      const page = await this.spotifyApiService.getSavedTracks(userId, limit, offset);
      if (!page.items.length) {
        break;
      }

      for (const item of page.items) {
        const track = item.track;
        if (!track) continue;

        const releaseYear = track.album?.release_date ? parseInt(track.album.release_date.slice(0, 4), 10) : undefined;

        const storedTrack = await this.trackRepository.upsertFromSpotify({
          name: track.name,
          spotifyId: track.id,
          durationMs: track.duration_ms,
          artist: track.artists[0]
            ? {
                name: track.artists[0].name,
                spotifyId: track.artists[0].id
              }
            : undefined,
          album: track.album
            ? {
                name: track.album.name,
                spotifyId: track.album.id,
                releaseYear: Number.isNaN(releaseYear) ? undefined : releaseYear
              }
            : undefined
        });

        const existing = await this.userTrackRepository.findByUserAndTrack(userId, storedTrack.id);

        if (!existing) {
          await this.userTrackRepository.create({
            userId,
            trackId: storedTrack.id,
            status: TrackStatus.SAVED,
            sourceProvider: 'SPOTIFY'
          });
          created += 1;
        } else {
          await this.userTrackRepository.updateStatus(existing.id, existing.status, 'SPOTIFY');
          updated += 1;
        }
      }

      processed += page.items.length;
      offset += page.items.length;

      if (!page.next || page.items.length < limit) {
        break;
      }
    }

    return { created, updated };
  }
}
