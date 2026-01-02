export interface Track {
  id: string;
  name: string;
  spotifyId?: string | null;
  durationMs?: number | null;
  artistId?: string | null;
  albumId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}
