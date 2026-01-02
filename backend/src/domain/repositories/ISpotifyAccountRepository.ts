export interface SpotifyAccount {
  id: string;
  userId: string;
  accessToken: string;
  refreshToken: string;
  expiresAt: Date;
  scope: string;
  tokenType: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ISpotifyAccountRepository {
  findByUserId(userId: string): Promise<SpotifyAccount | null>;
  upsertTokens(params: {
    userId: string;
    accessToken: string;
    refreshToken: string;
    expiresAt: Date;
    scope: string;
    tokenType: string;
  }): Promise<SpotifyAccount>;
  updateAccessToken(params: {
    userId: string;
    accessToken: string;
    expiresAt: Date;
    refreshToken?: string;
    scope?: string;
    tokenType?: string;
  }): Promise<SpotifyAccount>;
}
