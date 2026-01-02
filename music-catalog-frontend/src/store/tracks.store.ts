import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { tracksApi } from '../api/tracksApi';
import type { TrackListItem, TrackStatus } from '../utils/types';

export const useTracksStore = defineStore('tracks', () => {
  const tracks = ref<TrackListItem[]>([]);
  const total = ref(0);
  const page = ref(1);
  const pageSize = ref(10);
  const statusFilter = ref<TrackStatus | 'ALL'>('ALL');
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const hasTracks = computed(() => tracks.value.length > 0);

  async function fetchTracks() {
    isLoading.value = true;
    error.value = null;
    try {
      const result = await tracksApi.listTracks({
        status: statusFilter.value,
        page: page.value,
        pageSize: pageSize.value
      });
      tracks.value = result.data;
      total.value = result.total;
      page.value = result.page;
      pageSize.value = result.pageSize;
    } catch (err) {
      error.value = 'Não foi possível carregar suas faixas.';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  function setStatusFilter(status: TrackStatus | 'ALL') {
    statusFilter.value = status;
    page.value = 1;
  }

  function setPage(newPage: number) {
    page.value = newPage;
  }

  async function updateTrackStatus(trackId: string, status: TrackStatus) {
    await tracksApi.updateTrackStatus(trackId, status);
    tracks.value = tracks.value.map((track) =>
      track.id === trackId ? { ...track, status } : track
    );
  }

  return {
    tracks,
    total,
    page,
    pageSize,
    statusFilter,
    isLoading,
    error,
    hasTracks,
    fetchTracks,
    setStatusFilter,
    setPage,
    updateTrackStatus
  };
});
