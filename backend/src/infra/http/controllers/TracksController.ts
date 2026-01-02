import { Request, Response } from 'express';
import { ListUserTracksService } from '../../../application/services/ListUserTracksService';
import { MarkTrackStatusService } from '../../../application/services/MarkTrackStatusService';
import { PrismaTrackRepository } from '../../repositories/PrismaTrackRepository';
import { PrismaUserTrackRepository } from '../../repositories/PrismaUserTrackRepository';

const trackRepository = new PrismaTrackRepository();
const userTrackRepository = new PrismaUserTrackRepository();

const listUserTracksService = new ListUserTracksService(userTrackRepository);
const markTrackStatusService = new MarkTrackStatusService(trackRepository, userTrackRepository);

class TracksController {
  async index(req: Request, res: Response) {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const { status, page = '1', pageSize = '20' } = req.query;

    const result = await listUserTracksService.execute({
      userId: req.user.id,
      status: typeof status === 'string' ? status : undefined,
      page: Number(page) || 1,
      pageSize: Number(pageSize) || 20
    });

    return res.json(result);
  }

  async updateStatus(req: Request, res: Response) {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const { trackId } = req.params;
    const { status } = req.body as { status?: string };

    if (!status) {
      return res.status(400).json({ message: 'status is required.' });
    }

    try {
      const userTrack = await markTrackStatusService.execute({
        userId: req.user.id,
        trackId,
        status
      });

      return res.json({
        trackId: userTrack.trackId,
        status: userTrack.status,
        sourceProvider: userTrack.sourceProvider
      });
    } catch (error) {
      if (error instanceof Error) {
        return res.status(400).json({ message: error.message });
      }

      return res.status(500).json({ message: 'Unexpected error' });
    }
  }
}

export const tracksController = new TracksController();
