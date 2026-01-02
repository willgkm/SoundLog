import { env } from './env';

export const spotifyConfig = {
  clientId: env.SPOTIFY_CLIENT_ID,
  clientSecret: env.SPOTIFY_CLIENT_SECRET,
  redirectUri: env.SPOTIFY_REDIRECT_URI,
  scopes: env.SPOTIFY_SCOPES.split(' '),
  scopeString: env.SPOTIFY_SCOPES,
  syncLimit: env.SPOTIFY_SYNC_LIMIT,
  apiBaseUrl: 'https://api.spotify.com/v1',
  tokenUrl: 'https://accounts.spotify.com/api/token',
  authorizeUrl: 'https://accounts.spotify.com/authorize'
};
