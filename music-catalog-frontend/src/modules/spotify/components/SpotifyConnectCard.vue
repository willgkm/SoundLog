<template>
  <a-card>
    <template #title>
      Integração Spotify
    </template>
    <p v-if="!isConnected">
      Conecte-se ao Spotify para importar sua biblioteca, playlists e manter tudo sincronizado.
    </p>
    <p v-else>
      Biblioteca conectada! Você pode sincronizar novamente sempre que quiser.
    </p>

    <div class="actions">
      <a-button v-if="!isConnected" type="primary" @click="$emit('connect')">
        Conectar com Spotify
      </a-button>
      <a-button v-else type="primary" :loading="isSyncing" @click="$emit('sync')">
        Sincronizar biblioteca
      </a-button>
    </div>

    <div v-if="summary" class="summary">
      <p>Última sincronização:</p>
      <ul>
        <li>Faixas novas: {{ summary.created }}</li>
        <li>Faixas atualizadas: {{ summary.updated }}</li>
      </ul>
    </div>
  </a-card>
</template>

<script setup lang="ts">
import type { SpotifySyncSummary } from '../../../utils/types';

defineProps<{
  isConnected: boolean;
  isSyncing: boolean;
  summary?: SpotifySyncSummary | null;
}>();

defineEmits<{
  (e: 'connect'): void;
  (e: 'sync'): void;
}>();
</script>

<style scoped>
.actions {
  display: flex;
  gap: 1rem;
  margin: 1rem 0;
  flex-wrap: wrap;
}

.summary {
  border-top: 1px solid #f0f0f0;
  padding-top: 1rem;
}
</style>
