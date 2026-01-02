import { backendHttp } from './httpClient';
import type { PaginatedResult, TrackListItem, TrackStatus } from '../utils/types';

export interface ListTracksParams {
  status?: TrackStatus | 'ALL';
  page?: number;
  pageSize?: number;
}

export const tracksApi = {
  async listTracks(params: ListTracksParams): Promise<PaginatedResult<TrackListItem>> {
    const { data } = await backendHttp.get<PaginatedResult<TrackListItem>>('/tracks', {
      params: {
        status: params.status && params.status !== 'ALL' ? params.status : undefined,
        page: params.page,
        pageSize: params.pageSize
      }
    });
    return data;
  },
  async updateTrackStatus(trackId: string, status: TrackStatus) {
    const { data } = await backendHttp.patch(`/tracks/${trackId}/status`, { status });
    return data;
  }
};
