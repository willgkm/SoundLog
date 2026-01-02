<template>
  <a-row :gutter="16">
    <a-col :span="6">
      <a-card>
        <a-statistic title="Faixas" :value="overview.totalTracks" />
      </a-card>
    </a-col>
    <a-col v-for="item in statusEntries" :key="item.label" :span="6">
      <a-card>
        <a-statistic :title="item.label" :value="item.count" />
      </a-card>
    </a-col>
    <a-col :span="6" v-if="overview.playlistCount !== undefined">
      <a-card>
        <a-statistic title="Playlists" :value="overview.playlistCount" />
      </a-card>
    </a-col>
  </a-row>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { StatsOverview } from '../../../utils/types';

const props = defineProps<{ overview: StatsOverview }>();

const statusEntries = computed(() =>
  Object.entries(props.overview.totalsByStatus || {}).map(([key, value]) => ({
    label: key,
    count: value as number
  }))
);
</script>
