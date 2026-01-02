import { createRouter, createWebHistory } from 'vue-router';
import { authRoutes } from './routes/auth.routes';
import { appRoutes } from './routes/app.routes';
import { setupAuthGuard } from '../utils/authGuard';

const router = createRouter({
  history: createWebHistory(),
  routes: [...authRoutes, ...appRoutes, { path: '/:pathMatch(.*)*', redirect: '/' }]
});

setupAuthGuard(router);

export default router;
