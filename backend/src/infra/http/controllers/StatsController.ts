import { Request, Response } from 'express';
import { GetUserStatsService } from '../../../application/services/GetUserStatsService';
import { PrismaPlaylistRepository } from '../../repositories/PrismaPlaylistRepository';
import { PrismaUserTrackRepository } from '../../repositories/PrismaUserTrackRepository';

const userTrackRepository = new PrismaUserTrackRepository();
const playlistRepository = new PrismaPlaylistRepository();
const getUserStatsService = new GetUserStatsService(userTrackRepository, playlistRepository);

class StatsController {
  async overview(req: Request, res: Response) {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const overview = await getUserStatsService.execute(req.user.id);
      return res.json(overview);
    } catch (error) {
      if (error instanceof Error) {
        return res.status(400).json({ message: error.message });
      }

      return res.status(500).json({ message: 'Unexpected error' });
    }
  }
}

export const statsController = new StatsController();
