import { defineStore } from 'pinia';
import { ref } from 'vue';
import { statsApi } from '../api/statsApi';
import type { StatsOverview } from '../utils/types';

export const useStatsStore = defineStore('stats', () => {
  const overview = ref<StatsOverview | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  async function fetchOverview() {
    isLoading.value = true;
    error.value = null;
    try {
      overview.value = await statsApi.getOverview();
    } catch (err) {
      error.value = 'Não foi possível carregar as estatísticas.';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  return {
    overview,
    isLoading,
    error,
    fetchOverview
  };
});
