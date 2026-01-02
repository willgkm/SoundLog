import { Router } from 'express';
import { tracksController } from '../controllers/TracksController';
import { authMiddleware } from '../middlewares/auth';

const tracksRoutes = Router();

tracksRoutes.use(authMiddleware);
tracksRoutes.get('/', (req, res) => tracksController.index(req, res));
tracksRoutes.patch('/:trackId/status', (req, res) => tracksController.updateStatus(req, res));

export { tracksRoutes };
