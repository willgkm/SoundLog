import { Track } from '../entities/Track';

export interface SpotifyTrackArtistPayload {
  name: string;
  spotifyId?: string | null;
}

export interface SpotifyTrackAlbumPayload {
  name: string;
  spotifyId?: string | null;
  releaseYear?: number | null;
}

export interface SpotifyTrackPayload {
  name: string;
  spotifyId?: string | null;
  durationMs?: number | null;
  artist?: SpotifyTrackArtistPayload;
  album?: SpotifyTrackAlbumPayload;
}

export interface ITrackRepository {
  findById(id: string): Promise<Track | null>;
  findBySpotifyId(spotifyId: string): Promise<Track | null>;
  upsertFromSpotify(payload: SpotifyTrackPayload): Promise<Track>;
}
