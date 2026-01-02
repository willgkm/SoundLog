export interface Album {
  id: string;
  name: string;
  spotifyId?: string | null;
  releaseYear?: number | null;
  artistId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}
