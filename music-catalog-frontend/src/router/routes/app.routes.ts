import type { RouteRecordRaw } from 'vue-router';

export const appRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('../../layouts/AppLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        redirect: { name: 'tracks' }
      },
      {
        path: 'tracks',
        name: 'tracks',
        component: () => import('../../modules/tracks/pages/TracksPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'spotify',
        name: 'spotify-connect',
        component: () => import('../../modules/spotify/pages/SpotifyConnectPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'stats',
        name: 'stats-overview',
        component: () => import('../../modules/stats/pages/StatsOverviewPage.vue'),
        meta: { requiresAuth: true }
      }
    ]
  }
];
