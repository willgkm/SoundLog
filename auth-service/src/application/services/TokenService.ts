import crypto from 'crypto';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { env } from '../../config/env';

export interface TokenPayload {
  sub: string;
  email: string;
}

interface TokenSecrets {
  accessSecret: string;
  refreshSecret: string;
}

export class TokenService {
  private readonly secrets: TokenSecrets;

  constructor(secrets?: Partial<TokenSecrets>) {
    this.secrets = {
      accessSecret: secrets?.accessSecret ?? env.JWT_ACCESS_SECRET,
      refreshSecret: secrets?.refreshSecret ?? env.JWT_REFRESH_SECRET,
    };
  }

  generateAccessToken(payload: TokenPayload): string {
    return jwt.sign(payload, this.secrets.accessSecret, { expiresIn: '15m' });
  }

  generateRefreshToken(payload: TokenPayload): { token: string; expiresAt: Date } {
    const token = jwt.sign(payload, this.secrets.refreshSecret, { expiresIn: '7d' });
    const decoded = jwt.decode(token) as JwtPayload | null;
    const expiresAt = decoded?.exp ? new Date(decoded.exp * 1000) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    return { token, expiresAt };
  }

  verifyAccessToken(token: string): JwtPayload & TokenPayload {
    return jwt.verify(token, this.secrets.accessSecret) as JwtPayload & TokenPayload;
  }

  verifyRefreshToken(token: string): JwtPayload & TokenPayload {
    return jwt.verify(token, this.secrets.refreshSecret) as JwtPayload & TokenPayload;
  }

  hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }
}
