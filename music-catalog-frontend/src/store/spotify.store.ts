import { defineStore } from 'pinia';
import { ref } from 'vue';
import { spotifyApi } from '../api/spotifyApi';
import type { SpotifySyncSummary } from '../utils/types';

export const useSpotifyStore = defineStore('spotify', () => {
  const isConnected = ref(false);
  const isSyncing = ref(false);
  const lastSummary = ref<SpotifySyncSummary | null>(null);

  async function connect() {
    const url = await spotifyApi.getAuthorizationUrl();
    window.location.href = url;
  }

  async function syncLibrary() {
    isSyncing.value = true;
    try {
      const summary = await spotifyApi.syncLibrary();
      lastSummary.value = summary;
      isConnected.value = true;
      return summary;
    } finally {
      isSyncing.value = false;
    }
  }

  function setConnected(status: boolean) {
    isConnected.value = status;
  }

  return {
    isConnected,
    isSyncing,
    lastSummary,
    connect,
    syncLibrary,
    setConnected
  };
});
