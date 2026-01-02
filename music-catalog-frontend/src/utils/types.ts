export type TrackStatus =
  | 'LISTENED'
  | 'SAVED'
  | 'DISLIKED'
  | 'TO_LISTEN'
  | 'IN_PROGRESS';

export interface User {
  id: string;
  email: string;
  name?: string;
}

export interface TrackListItem {
  id: string;
  name: string;
  artistName?: string | null;
  albumName?: string | null;
  status: TrackStatus;
  sourceProvider: string;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface TrackFilters {
  status?: TrackStatus | 'ALL';
  page: number;
  pageSize: number;
}

export interface SpotifySyncSummary {
  created: number;
  updated: number;
}

export interface StatsOverview {
  totalTracks: number;
  totalsByStatus: Record<TrackStatus, number>;
  topArtists: Array<{ artistName: string; trackCount: number }>;
  playlistCount?: number;
}

export const TRACK_STATUS_OPTIONS: Array<{ label: string; value: TrackStatus }> = [
  { label: 'Ouvidas', value: 'LISTENED' },
  { label: 'Salvas', value: 'SAVED' },
  { label: 'Descurtidas', value: 'DISLIKED' },
  { label: 'Para ouvir', value: 'TO_LISTEN' },
  { label: 'Em progresso', value: 'IN_PROGRESS' }
];
