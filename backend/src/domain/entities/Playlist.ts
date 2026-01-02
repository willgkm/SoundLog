export interface Playlist {
  id: string;
  userId: string;
  name: string;
  provider: string;
  spotifyId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}
