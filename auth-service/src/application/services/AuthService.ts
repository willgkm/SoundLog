import argon2 from 'argon2';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { User } from '../../domain/entities/User';
import { TokenPayload, TokenService } from './TokenService';

interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

interface LoginInput {
  email: string;
  password: string;
}

export class AuthService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly tokenService: TokenService,
  ) {}

  async register(data: RegisterInput) {
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new Error('Email already registered');
    }

    const passwordHash = await argon2.hash(data.password);
    const user = await this.userRepository.create({
      name: data.name,
      email: data.email,
      passwordHash,
    });

    const tokens = await this.issueTokens(user);
    return { user: this.stripSensitiveFields(user), ...tokens };
  }

  async login(data: LoginInput) {
    const user = await this.userRepository.findByEmail(data.email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const passwordMatches = await argon2.verify(user.passwordHash, data.password);
    if (!passwordMatches) {
      throw new Error('Invalid credentials');
    }

    const tokens = await this.issueTokens(user);
    return { user: this.stripSensitiveFields(user), ...tokens };
  }

  async refresh(refreshToken: string) {
    const payload = this.tokenService.verifyRefreshToken(refreshToken);
    const tokenHash = this.tokenService.hashToken(refreshToken);
    const storedToken = await this.userRepository.findRefreshTokenByHash(tokenHash);

    if (!storedToken || storedToken.revoked) {
      throw new Error('Invalid refresh token');
    }

    if (storedToken.userId !== payload.sub) {
      await this.userRepository.revokeRefreshToken(storedToken.id);
      throw new Error('Invalid refresh token');
    }

    if (storedToken.expiresAt < new Date()) {
      await this.userRepository.revokeRefreshToken(storedToken.id);
      throw new Error('Refresh token expired');
    }

    const user = await this.userRepository.findById(payload.sub);
    if (!user) {
      await this.userRepository.revokeRefreshToken(storedToken.id);
      throw new Error('User no longer exists');
    }

    await this.userRepository.revokeRefreshToken(storedToken.id);

    const tokens = await this.issueTokens(user);
    return { user: this.stripSensitiveFields(user), ...tokens };
  }

  async logout(refreshToken: string) {
    const tokenHash = this.tokenService.hashToken(refreshToken);
    const storedToken = await this.userRepository.findRefreshTokenByHash(tokenHash);
    if (storedToken) {
      await this.userRepository.revokeRefreshToken(storedToken.id);
    }
  }

  async getUserProfile(userId: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return this.stripSensitiveFields(user);
  }

  private async issueTokens(user: User) {
    const payload: TokenPayload = { sub: user.id, email: user.email };
    const accessToken = this.tokenService.generateAccessToken(payload);
    const { token: refreshToken, expiresAt } = this.tokenService.generateRefreshToken(payload);
    const refreshTokenHash = this.tokenService.hashToken(refreshToken);

    await this.userRepository.saveRefreshToken({
      userId: user.id,
      tokenHash: refreshTokenHash,
      expiresAt,
    });

    return { accessToken, refreshToken };
  }

  private stripSensitiveFields(user: User) {
    const { passwordHash, ...rest } = user;
    return rest;
  }
}
