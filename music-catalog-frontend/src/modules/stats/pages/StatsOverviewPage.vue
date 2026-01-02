<template>
  <div>
    <PageHeader title="Estatísticas" subtitle="Resumo do seu catálogo." />
    <ErrorAlert :message="statsStore.error" />
    <LoadingSpinner v-if="statsStore.isLoading && !statsStore.overview" />
    <div v-else-if="statsStore.overview" class="content">
      <StatsCardsRow :overview="statsStore.overview" />
      <TopArtistsChart :artists="statsStore.overview.topArtists" />
    </div>
    <EmptyState v-else description="Sem dados para mostrar." />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import PageHeader from '../../../components/common/PageHeader.vue';
import LoadingSpinner from '../../../components/common/LoadingSpinner.vue';
import ErrorAlert from '../../../components/common/ErrorAlert.vue';
import EmptyState from '../../../components/common/EmptyState.vue';
import StatsCardsRow from '../components/StatsCardsRow.vue';
import TopArtistsChart from '../components/TopArtistsChart.vue';
import { useStatsStore } from '../../../store/stats.store';

const statsStore = useStatsStore();

onMounted(() => {
  statsStore.fetchOverview();
});
</script>

<style scoped>
.content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
</style>
