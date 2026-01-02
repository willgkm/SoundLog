import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useTracksStore } from '@/store/tracks.store';
import { tracksApi } from '@/api/tracksApi';

vi.mock('@/api/tracksApi', () => ({
  tracksApi: {
    listTracks: vi.fn(),
    updateTrackStatus: vi.fn()
  }
}));

const mockedTracksApi = tracksApi as unknown as {
  listTracks: ReturnType<typeof vi.fn>;
  updateTrackStatus: ReturnType<typeof vi.fn>;
};

const sampleResponse = {
  data: [
    {
      id: '1',
      name: 'Song',
      artistName: 'Artist',
      albumName: 'Album',
      status: 'SAVED',
      sourceProvider: 'SPOTIFY'
    }
  ],
  total: 1,
  page: 1,
  pageSize: 10
};

describe('tracks.store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.resetAllMocks();
  });

  it('fetches tracks and populates state', async () => {
    mockedTracksApi.listTracks.mockResolvedValue(sampleResponse);

    const store = useTracksStore();
    await store.fetchTracks();

    expect(store.tracks).toHaveLength(1);
    expect(store.total).toBe(1);
  });

  it('updates track status locally', async () => {
    mockedTracksApi.listTracks.mockResolvedValue(sampleResponse);
    mockedTracksApi.updateTrackStatus.mockResolvedValue({});

    const store = useTracksStore();
    await store.fetchTracks();
    await store.updateTrackStatus('1', 'LISTENED');

    expect(store.tracks[0].status).toBe('LISTENED');
  });
});
