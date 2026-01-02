import { IUserTrackRepository } from '../../domain/repositories/IUserTrackRepository';
import { TrackStatus, isValidTrackStatus } from '../../domain/value-objects/TrackStatus';

interface ListUserTracksInput {
  userId: string;
  status?: string;
  page?: number;
  pageSize?: number;
}

export class ListUserTracksService {
  constructor(private userTrackRepository: IUserTrackRepository) {}

  async execute({ userId, status, page = 1, pageSize = 20 }: ListUserTracksInput) {
    const normalizedStatus = status && isValidTrackStatus(status) ? (status as TrackStatus) : undefined;

    return this.userTrackRepository.listByUser({
      userId,
      status: normalizedStatus,
      page,
      pageSize
    });
  }
}
