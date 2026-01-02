import { Request, Response } from 'express';
import { SpotifyAuthService } from '../../../application/spotify/SpotifyAuthService';
import { SpotifyApiService } from '../../../application/spotify/SpotifyApiService';
import { SyncSpotifyLibraryService } from '../../../application/services/SyncSpotifyLibraryService';
import { PrismaSpotifyAccountRepository } from '../../repositories/PrismaSpotifyAccountRepository';
import { PrismaTrackRepository } from '../../repositories/PrismaTrackRepository';
import { PrismaUserTrackRepository } from '../../repositories/PrismaUserTrackRepository';

const spotifyAccountRepository = new PrismaSpotifyAccountRepository();
const spotifyAuthService = new SpotifyAuthService(spotifyAccountRepository);
const spotifyApiService = new SpotifyApiService(spotifyAccountRepository, spotifyAuthService);
const trackRepository = new PrismaTrackRepository();
const userTrackRepository = new PrismaUserTrackRepository();
const syncSpotifyLibraryService = new SyncSpotifyLibraryService(
  spotifyApiService,
  trackRepository,
  userTrackRepository
);

class SpotifyController {
  getAuthorizationUrl(req: Request, res: Response) {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const url = spotifyAuthService.getAuthorizationUrl(req.user.id);
    return res.json({ authorizationUrl: url });
  }

  async exchangeCode(req: Request, res: Response) {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const { code } = req.body as { code?: string };

    if (!code) {
      return res.status(400).json({ message: 'code is required.' });
    }

    try {
      const account = await spotifyAuthService.exchangeCodeForTokens(req.user.id, code);
      return res.status(201).json({
        userId: account.userId,
        expiresAt: account.expiresAt,
        scope: account.scope
      });
    } catch (error) {
      if (error instanceof Error) {
        return res.status(400).json({ message: error.message });
      }

      return res.status(500).json({ message: 'Unexpected error' });
    }
  }

  async syncLibrary(req: Request, res: Response) {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const summary = await syncSpotifyLibraryService.execute({ userId: req.user.id });
      return res.json({ summary });
    } catch (error) {
      if (error instanceof Error) {
        return res.status(400).json({ message: error.message });
      }

      return res.status(500).json({ message: 'Unexpected error' });
    }
  }
}

export const spotifyController = new SpotifyController();
