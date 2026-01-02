<template>
  <a-tag :color="color">{{ label }}</a-tag>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { TrackStatus } from '../../../utils/types';

const STATUS_LABELS: Record<TrackStatus, string> = {
  LISTENED: 'Ouvida',
  SAVED: 'Salva',
  DISLIKED: 'Descurtida',
  TO_LISTEN: 'Para ouvir',
  IN_PROGRESS: 'Em progresso'
};

const STATUS_COLORS: Record<TrackStatus, string> = {
  LISTENED: 'green',
  SAVED: 'blue',
  DISLIKED: 'red',
  TO_LISTEN: 'gold',
  IN_PROGRESS: 'purple'
};

const props = defineProps<{ status: TrackStatus }>();

const label = computed(() => STATUS_LABELS[props.status]);
const color = computed(() => STATUS_COLORS[props.status]);
</script>
