<template>
  <div>
    <PageHeader title="Minha Biblioteca" subtitle="Gerencie suas faixas e status.">
      <template #actions>
        <a-button type="default" @click="tracksStore.fetchTracks">Atualizar</a-button>
      </template>
    </PageHeader>
    <a-card>
      <div class="filters">
        <span>Status:</span>
        <a-select
          style="width: 220px"
          :value="tracksStore.statusFilter"
          @change="handleStatusChange"
        >
          <a-select-option value="ALL">Todos</a-select-option>
          <a-select-option v-for="option in statusOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </a-select-option>
        </a-select>
      </div>
      <ErrorAlert :message="tracksStore.error" />
      <LoadingSpinner v-if="tracksStore.isLoading && !tracksStore.hasTracks" />
      <TrackTable
        v-else-if="tracksStore.hasTracks"
        :tracks="tracksStore.tracks"
        :loading="tracksStore.isLoading"
        :page="tracksStore.page"
        :page-size="tracksStore.pageSize"
        :total="tracksStore.total"
        @page-change="handlePageChange"
        @update-status="handleUpdateStatus"
      />
      <EmptyState v-else description="Nenhuma faixa encontrada com os filtros selecionados." />
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { message } from 'ant-design-vue';
import PageHeader from '../../../components/common/PageHeader.vue';
import ErrorAlert from '../../../components/common/ErrorAlert.vue';
import LoadingSpinner from '../../../components/common/LoadingSpinner.vue';
import EmptyState from '../../../components/common/EmptyState.vue';
import TrackTable from '../components/TrackTable.vue';
import { useTracksStore } from '../../../store/tracks.store';
import { TRACK_STATUS_OPTIONS, type TrackStatus } from '../../../utils/types';

const tracksStore = useTracksStore();
const statusOptions = TRACK_STATUS_OPTIONS;

onMounted(() => {
  tracksStore.fetchTracks();
});

function handleStatusChange(value: TrackStatus | 'ALL') {
  tracksStore.setStatusFilter(value);
  tracksStore.fetchTracks();
}

function handlePageChange(newPage: number) {
  tracksStore.setPage(newPage);
  tracksStore.fetchTracks();
}

async function handleUpdateStatus({ trackId, status }: { trackId: string; status: TrackStatus }) {
  await tracksStore.updateTrackStatus(trackId, status);
  message.success('Status atualizado');
}
</script>

<style scoped>
.filters {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
}
</style>
