import { config } from 'dotenv';
import { z } from 'zod';

config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().min(1).default('postgresql://user:password@localhost:5432/music_catalog'),
  JWT_SECRET: z.string().min(1).default('dev_jwt_secret'),
  SPOTIFY_CLIENT_ID: z.string().min(1).default('spotify-client-id'),
  SPOTIFY_CLIENT_SECRET: z.string().min(1).default('spotify-client-secret'),
  SPOTIFY_REDIRECT_URI: z.string().min(1).default('http://localhost:3000/spotify/callback'),
  SPOTIFY_SCOPES: z.string().min(1).default('user-library-read playlist-read-private playlist-read-collaborative'),
  SPOTIFY_SYNC_LIMIT: z.coerce.number().default(100)
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables', parsed.error.flatten().fieldErrors);
  throw new Error('Invalid environment variables.');
}

export const env = parsed.data;
