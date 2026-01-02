import axios from 'axios';
import { spotifyConfig } from '../../config/spotify';
import { ISpotifyAccountRepository } from '../../domain/repositories/ISpotifyAccountRepository';
import { SpotifyAuthService } from './SpotifyAuthService';

export interface SpotifySavedTrackItem {
  track: {
    id?: string;
    name: string;
    duration_ms?: number;
    artists: Array<{ id?: string; name: string }>;
    album: {
      id?: string;
      name: string;
      release_date?: string;
    };
  };
}

export interface SpotifySavedTrackPage {
  items: SpotifySavedTrackItem[];
  total: number;
  limit: number;
  offset: number;
  next?: string | null;
}

export interface SpotifyPlaylistItem {
  id: string;
  name: string;
  owner: { id?: string; display_name?: string };
  tracks: { total: number };
}

export class SpotifyApiService {
  constructor(
    private spotifyAccountRepository: ISpotifyAccountRepository,
    private spotifyAuthService: SpotifyAuthService
  ) {}

  async getSavedTracks(userId: string, limit = 50, offset = 0): Promise<SpotifySavedTrackPage> {
    const accessToken = await this.ensureAccessToken(userId);

    const response = await axios.get(`${spotifyConfig.apiBaseUrl}/me/tracks`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      params: { limit, offset }
    });

    return response.data as SpotifySavedTrackPage;
  }

  async getPlaylists(userId: string): Promise<SpotifyPlaylistItem[]> {
    const accessToken = await this.ensureAccessToken(userId);

    const response = await axios.get(`${spotifyConfig.apiBaseUrl}/me/playlists`, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });

    return (response.data.items ?? []) as SpotifyPlaylistItem[];
  }

  private async ensureAccessToken(userId: string): Promise<string> {
    const account = await this.spotifyAccountRepository.findByUserId(userId);

    if (!account) {
      throw new Error('Spotify account not linked for this user.');
    }

    if (account.expiresAt.getTime() <= Date.now()) {
      const refreshed = await this.spotifyAuthService.refreshAccessToken(userId);
      return refreshed.accessToken;
    }

    return account.accessToken;
  }
}
