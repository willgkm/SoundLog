import { Router } from 'express';
import { tracksRoutes } from './tracks.routes';
import { spotifyRoutes } from './spotify.routes';
import { statsRoutes } from './stats.routes';

const routes = Router();

routes.get('/health', (_req, res) => res.json({ status: 'ok' }));
routes.use('/tracks', tracksRoutes);
routes.use('/spotify', spotifyRoutes);
routes.use('/stats', statsRoutes);

export default routes;
