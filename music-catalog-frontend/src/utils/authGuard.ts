import type { Router } from 'vue-router';
import { useAuthStore } from '../store/auth.store';

export const setupAuthGuard = (router: Router) => {
  router.beforeEach(async (to, _from, next) => {
    const authStore = useAuthStore();

    if (!authStore.accessToken) {
      authStore.setTokenFromStorage();
    }

    if (authStore.isAuthenticated && !authStore.user) {
      try {
        await authStore.fetchMe();
      } catch (error) {
        console.error(error);
      }
    }

    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
      next({ name: 'login', query: { redirect: to.fullPath } });
      return;
    }

    if (to.meta.guestOnly && authStore.isAuthenticated) {
      next({ name: 'tracks' });
      return;
    }

    next();
  });
};
