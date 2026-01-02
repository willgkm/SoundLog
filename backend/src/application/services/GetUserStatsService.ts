import { IPlaylistRepository } from '../../domain/repositories/IPlaylistRepository';
import { IUserTrackRepository } from '../../domain/repositories/IUserTrackRepository';

export class GetUserStatsService {
  constructor(
    private userTrackRepository: IUserTrackRepository,
    private playlistRepository: IPlaylistRepository
  ) {}

  async execute(userId: string) {
    const [totalTracks, totalsByStatus, topArtists, playlistCount] = await Promise.all([
      this.userTrackRepository.countTotalByUser(userId),
      this.userTrackRepository.countByStatus(userId),
      this.userTrackRepository.topArtistsByTrackCount(userId, 5),
      this.playlistRepository.countByUser(userId)
    ]);

    return {
      totalTracks,
      totalsByStatus,
      topArtists,
      playlistCount
    };
  }
}
