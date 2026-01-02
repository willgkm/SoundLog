import { ITrackRepository } from '../../domain/repositories/ITrackRepository';
import { IUserTrackRepository } from '../../domain/repositories/IUserTrackRepository';
import { TrackStatus, isValidTrackStatus } from '../../domain/value-objects/TrackStatus';

interface MarkTrackStatusInput {
  userId: string;
  trackId: string;
  status: string;
  sourceProvider?: string;
}

export class MarkTrackStatusService {
  constructor(
    private trackRepository: ITrackRepository,
    private userTrackRepository: IUserTrackRepository
  ) {}

  async execute({ userId, trackId, status, sourceProvider = 'INTERNAL' }: MarkTrackStatusInput) {
    if (!isValidTrackStatus(status)) {
      throw new Error('Invalid track status provided.');
    }

    const track = await this.trackRepository.findById(trackId);

    if (!track) {
      throw new Error('Track not found.');
    }

    const existing = await this.userTrackRepository.findByUserAndTrack(userId, trackId);

    if (!existing) {
      return this.userTrackRepository.create({
        userId,
        trackId,
        status: status as TrackStatus,
        sourceProvider
      });
    }

    return this.userTrackRepository.updateStatus(existing.id, status as TrackStatus, sourceProvider);
  }
}
