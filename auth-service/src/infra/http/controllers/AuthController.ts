import { Request, Response } from 'express';
import { z } from 'zod';
import { AuthService } from '../../../application/services/AuthService';
import { TokenService } from '../../../application/services/TokenService';

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly tokenService: TokenService,
  ) {}

  register = async (req: Request, res: Response) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Invalid request data', errors: parsed.error.flatten() });
    }

    try {
      const result = await this.authService.register(parsed.data);
      return res.status(201).json(result);
    } catch (error) {
      return this.handleError(error, res);
    }
  };

  login = async (req: Request, res: Response) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Invalid request data', errors: parsed.error.flatten() });
    }

    try {
      const result = await this.authService.login(parsed.data);
      return res.status(200).json(result);
    } catch (error) {
      return this.handleError(error, res);
    }
  };

  refresh = async (req: Request, res: Response) => {
    const parsed = refreshSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Invalid request data', errors: parsed.error.flatten() });
    }

    try {
      const result = await this.authService.refresh(parsed.data.refreshToken);
      return res.status(200).json(result);
    } catch (error) {
      return this.handleError(error, res);
    }
  };

  logout = async (req: Request, res: Response) => {
    const parsed = refreshSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Invalid request data', errors: parsed.error.flatten() });
    }

    try {
      await this.authService.logout(parsed.data.refreshToken);
      return res.status(204).send();
    } catch (error) {
      return this.handleError(error, res);
    }
  };

  me = async (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ message: 'Missing Authorization header' });
    }

    const [scheme, token] = authHeader.split(' ');
    if (!token || scheme !== 'Bearer') {
      return res.status(401).json({ message: 'Invalid Authorization header' });
    }

    try {
      const payload = this.tokenService.verifyAccessToken(token);
      const user = await this.authService.getUserProfile(payload.sub);
      return res.status(200).json({ user });
    } catch (error) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
  };

  private handleError(error: unknown, res: Response) {
    const message = error instanceof Error ? error.message : 'Unexpected error';
    const status = message.toLowerCase().includes('credential') ? 401 : 400;
    return res.status(status).json({ message });
  }
}
