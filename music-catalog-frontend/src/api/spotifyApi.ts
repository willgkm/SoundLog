import { backendHttp } from './httpClient';
import type { SpotifySyncSummary } from '../utils/types';

export const spotifyApi = {
  async getAuthorizationUrl(): Promise<string> {
    const { data } = await backendHttp.get<{ authorizationUrl: string }>('/spotify/auth/url');
    return data.authorizationUrl;
  },
  async syncLibrary(): Promise<SpotifySyncSummary> {
    const { data } = await backendHttp.post<{ summary: SpotifySyncSummary }>('/spotify/sync/library');
    return data.summary;
  }
};
