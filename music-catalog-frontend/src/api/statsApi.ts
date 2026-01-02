import { backendHttp } from './httpClient';
import type { StatsOverview } from '../utils/types';

export const statsApi = {
  async getOverview(): Promise<StatsOverview> {
    const { data } = await backendHttp.get<StatsOverview>('/stats/overview');
    return data;
  }
};
