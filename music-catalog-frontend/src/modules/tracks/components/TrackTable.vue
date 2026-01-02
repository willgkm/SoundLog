<template>
  <a-table
    :data-source="tracks"
    :loading="loading"
    :pagination="pagination"
    row-key="id"
    @change="handleTableChange"
  >
    <a-table-column key="name" title="Faixa" data-index="name" />
    <a-table-column key="artist" title="Artista">
      <template #default="{ record }">
        {{ record.artistName || '-' }}
      </template>
    </a-table-column>
    <a-table-column key="album" title="Álbum">
      <template #default="{ record }">
        {{ record.albumName || '-' }}
      </template>
    </a-table-column>
    <a-table-column key="status" title="Status">
      <template #default="{ record }">
        <TrackStatusTag :status="record.status" />
      </template>
    </a-table-column>
    <a-table-column key="actions" title="Ações">
      <template #default="{ record }">
        <a-dropdown trigger="click">
          <a-button>Alterar status</a-button>
          <template #overlay>
            <a-menu @click="({ key }) => onStatusSelect(record.id, key as TrackStatus)">
              <a-menu-item
                v-for="option in statusOptions"
                :key="option.value"
                :data-testid="`status-option-${option.value}`"
              >
                {{ option.label }}
              </a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </template>
    </a-table-column>
  </a-table>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import TrackStatusTag from './TrackStatusTag.vue';
import type { TrackListItem, TrackStatus } from '../../../utils/types';
import { TRACK_STATUS_OPTIONS } from '../../../utils/types';

const props = defineProps<{
  tracks: TrackListItem[];
  loading?: boolean;
  page: number;
  pageSize: number;
  total: number;
}>();

const emit = defineEmits<{
  (e: 'page-change', page: number): void;
  (e: 'update-status', payload: { trackId: string; status: TrackStatus }): void;
}>();

const pagination = computed(() => ({
  current: props.page,
  pageSize: props.pageSize,
  total: props.total,
  showSizeChanger: false
}));

const statusOptions = TRACK_STATUS_OPTIONS;

function handleTableChange(paginationInfo: { current?: number }) {
  emit('page-change', paginationInfo.current ?? 1);
}

function onStatusSelect(trackId: string, status: TrackStatus) {
  emit('update-status', { trackId, status });
}
</script>
