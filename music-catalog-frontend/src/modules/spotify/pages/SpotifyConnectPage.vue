<template>
  <div>
    <PageHeader title="Integração Spotify" subtitle="Conecte-se e sincronize sua biblioteca." />
    <SpotifyConnectCard
      :is-connected="spotifyStore.isConnected"
      :is-syncing="spotifyStore.isSyncing"
      :summary="spotifyStore.lastSummary"
      @connect="handleConnect"
      @sync="handleSync"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { notification } from 'ant-design-vue';
import PageHeader from '../../../components/common/PageHeader.vue';
import SpotifyConnectCard from '../components/SpotifyConnectCard.vue';
import { useSpotifyStore } from '../../../store/spotify.store';

const spotifyStore = useSpotifyStore();
const route = useRoute();

onMounted(() => {
  if (route.query.connected === 'true') {
    spotifyStore.setConnected(true);
    notification.success({ message: 'Spotify conectado!' });
  }
});

function handleConnect() {
  spotifyStore.connect();
}

async function handleSync() {
  try {
    const summary = await spotifyStore.syncLibrary();
    notification.success({
      message: 'Biblioteca sincronizada',
      description: `Novas: ${summary.created} | Atualizadas: ${summary.updated}`
    });
  } catch (error) {
    notification.error({ message: 'Erro ao sincronizar Spotify' });
  }
}
</script>
