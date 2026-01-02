import { Router } from 'express';
import { spotifyController } from '../controllers/SpotifyController';
import { authMiddleware } from '../middlewares/auth';

const spotifyRoutes = Router();

spotifyRoutes.use(authMiddleware);
spotifyRoutes.get('/auth/url', (req, res) => spotifyController.getAuthorizationUrl(req, res));
spotifyRoutes.post('/auth/tokens', (req, res) => spotifyController.exchangeCode(req, res));
spotifyRoutes.post('/sync/library', (req, res) => spotifyController.syncLibrary(req, res));

export { spotifyRoutes };
