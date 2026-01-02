import { TrackStatus } from '../value-objects/TrackStatus';

export interface UserTrack {
  id: string;
  userId: string;
  trackId: string;
  status: TrackStatus;
  sourceProvider: string;
  firstSeenAt: Date;
  lastUpdatedAt: Date;
}

export interface UserTrackListItem {
  trackId: string;
  trackName: string;
  artistName?: string | null;
  albumName?: string | null;
  status: TrackStatus;
  sourceProvider: string;
}

export interface ListUserTracksParams {
  userId: string;
  status?: TrackStatus;
  page: number;
  pageSize: number;
}

export interface ListUserTracksResult {
  data: UserTrackListItem[];
  total: number;
  page: number;
  pageSize: number;
}

export interface IUserTrackRepository {
  findByUserAndTrack(userId: string, trackId: string): Promise<UserTrack | null>;
  create(data: { userId: string; trackId: string; status: TrackStatus; sourceProvider: string }): Promise<UserTrack>;
  updateStatus(id: string, status: TrackStatus, sourceProvider?: string): Promise<UserTrack>;
  listByUser(params: ListUserTracksParams): Promise<ListUserTracksResult>;
  countTotalByUser(userId: string): Promise<number>;
  countByStatus(userId: string): Promise<Record<TrackStatus, number>>;
  topArtistsByTrackCount(userId: string, limit: number): Promise<Array<{ artistName: string; trackCount: number }>>;
}
