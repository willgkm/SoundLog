import axios from 'axios';
import { spotifyConfig } from '../../config/spotify';
import { ISpotifyAccountRepository, SpotifyAccount } from '../../domain/repositories/ISpotifyAccountRepository';

export class SpotifyAuthService {
  constructor(private spotifyAccountRepository: ISpotifyAccountRepository) {}

  getAuthorizationUrl(userId: string) {
    const params = new URLSearchParams({
      client_id: spotifyConfig.clientId,
      response_type: 'code',
      redirect_uri: spotifyConfig.redirectUri,
      scope: spotifyConfig.scopeString,
      state: userId
    });

    return `${spotifyConfig.authorizeUrl}?${params.toString()}`;
  }

  async exchangeCodeForTokens(userId: string, code: string): Promise<SpotifyAccount> {
    const payload = new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: spotifyConfig.redirectUri
    });

    const response = await axios.post(spotifyConfig.tokenUrl, payload.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      auth: {
        username: spotifyConfig.clientId,
        password: spotifyConfig.clientSecret
      }
    });

    const data = response.data as {
      access_token: string;
      refresh_token: string;
      expires_in: number;
      scope: string;
      token_type: string;
    };

    const expiresAt = new Date(Date.now() + data.expires_in * 1000);

    return this.spotifyAccountRepository.upsertTokens({
      userId,
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt,
      scope: data.scope,
      tokenType: data.token_type
    });
  }

  async refreshAccessToken(userId: string): Promise<SpotifyAccount> {
    const account = await this.spotifyAccountRepository.findByUserId(userId);

    if (!account) {
      throw new Error('Spotify account not found for this user.');
    }

    if (account.expiresAt.getTime() > Date.now()) {
      return account;
    }

    const payload = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: account.refreshToken
    });

    const response = await axios.post(spotifyConfig.tokenUrl, payload.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      auth: {
        username: spotifyConfig.clientId,
        password: spotifyConfig.clientSecret
      }
    });

    const data = response.data as {
      access_token: string;
      expires_in: number;
      refresh_token?: string;
      scope?: string;
      token_type?: string;
    };

    const expiresAt = new Date(Date.now() + data.expires_in * 1000);

    return this.spotifyAccountRepository.updateAccessToken({
      userId,
      accessToken: data.access_token,
      expiresAt,
      refreshToken: data.refresh_token ?? account.refreshToken,
      scope: data.scope ?? account.scope,
      tokenType: data.token_type ?? account.tokenType
    });
  }
}
