export interface IPlaylistRepository {
  countByUser(userId: string): Promise<number>;
}
