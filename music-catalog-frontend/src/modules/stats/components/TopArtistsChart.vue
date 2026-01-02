<template>
  <a-card title="Artistas mais tocados">
    <ul class="chart">
      <li v-for="artist in artists" :key="artist.artistName">
        <div class="row">
          <span>{{ artist.artistName }}</span>
          <strong>{{ artist.trackCount }}</strong>
        </div>
        <div class="bar">
          <div class="bar-fill" :style="{ width: toPercent(artist.trackCount) }"></div>
        </div>
      </li>
      <li v-if="!artists.length" class="empty">Nenhum dado disponível.</li>
    </ul>
  </a-card>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ artists: Array<{ artistName: string; trackCount: number }> }>();

const max = computed(() => Math.max(...props.artists.map((a) => a.trackCount), 1));

function toPercent(value: number) {
  return `${Math.round((value / max.value) * 100)}%`;
}
</script>

<style scoped>
.chart {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.row {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
}

.bar {
  background: #f0f0f0;
  height: 8px;
  border-radius: 999px;
}

.bar-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #1677ff, #42b883);
}

.empty {
  color: #8c8c8c;
}
</style>
