<template>
  <a-layout class="app-layout">
    <a-layout-sider v-model:collapsed="collapsed" collapsible class="app-sider">
      <div class="logo">music-catalog</div>
      <a-menu
        theme="dark"
        mode="inline"
        :selectedKeys="[selectedKey]"
        @click="handleMenuClick"
      >
        <a-menu-item v-for="item in menuItems" :key="item.key">
          <component :is="item.icon" />
          <span>{{ item.label }}</span>
        </a-menu-item>
      </a-menu>
    </a-layout-sider>
    <a-layout>
      <a-layout-header class="app-header">
        <div class="header-left">
          <strong>Music Catalog</strong>
        </div>
        <div class="header-right">
          <span class="user-email">{{ authStore.user?.email }}</span>
          <a-button type="link" danger @click="handleLogout">
            <LogoutOutlined />
            Sair
          </a-button>
        </div>
      </a-layout-header>
      <a-layout-content class="app-content">
        <RouterView />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  CustomerServiceOutlined,
  SyncOutlined,
  BarChartOutlined,
  LogoutOutlined
} from '@ant-design/icons-vue';
import { useAuthStore } from '../store/auth.store';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const collapsed = ref(false);

const menuItems = [
  { key: 'tracks', label: 'Minha Biblioteca', icon: CustomerServiceOutlined, routeName: 'tracks' },
  { key: 'spotify', label: 'Spotify', icon: SyncOutlined, routeName: 'spotify-connect' },
  { key: 'stats', label: 'Estatísticas', icon: BarChartOutlined, routeName: 'stats-overview' }
];

const selectedKey = computed(() => {
  if (route.name === 'spotify-connect') return 'spotify';
  if (route.name === 'stats-overview') return 'stats';
  return 'tracks';
});

function handleMenuClick({ key }: { key: string }) {
  const item = menuItems.find((menu) => menu.key === key);
  if (item) {
    router.push({ name: item.routeName });
  }
}

function handleLogout() {
  authStore.logout();
  router.push({ name: 'login' });
}
</script>

<style scoped>
.app-layout {
  min-height: 100vh;
}

.app-sider .logo {
  color: #fff;
  font-weight: 600;
  padding: 1rem;
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  padding: 0 1.5rem;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.app-content {
  padding: 1.5rem;
  background: #f5f5f5;
  min-height: calc(100vh - 64px);
}
</style>
