import { Router } from 'express';
import { statsController } from '../controllers/StatsController';
import { authMiddleware } from '../middlewares/auth';

const statsRoutes = Router();

statsRoutes.use(authMiddleware);
statsRoutes.get('/overview', (req, res) => statsController.overview(req, res));

export { statsRoutes };
