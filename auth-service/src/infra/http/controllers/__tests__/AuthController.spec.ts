import type { Request, Response } from 'express';
import { AuthController } from '../AuthController';
import type { AuthService } from '../../../../application/services/AuthService';
import type { TokenService } from '../../../../application/services/TokenService';

const mockResponse = () => {
  const res: Partial<Response> = {};
  res.status = jest.fn().mockReturnThis();
  res.json = jest.fn().mockReturnThis();
  res.send = jest.fn().mockReturnThis();
  return res as Response & {
    status: jest.Mock;
    json: jest.Mock;
    send: jest.Mock;
  };
};

describe('AuthController', () => {
  let authService: jest.Mocked<AuthService>;
  let tokenService: jest.Mocked<TokenService>;
  let controller: AuthController;

  beforeEach(() => {
    authService = {
      register: jest.fn(),
      login: jest.fn(),
      refresh: jest.fn(),
      logout: jest.fn(),
      getUserProfile: jest.fn(),
    } as unknown as jest.Mocked<AuthService>;

    tokenService = {
      verifyAccessToken: jest.fn(),
      verifyRefreshToken: jest.fn(),
      generateAccessToken: jest.fn(),
      generateRefreshToken: jest.fn(),
      hashToken: jest.fn(),
  } as unknown as jest.Mocked<TokenService>;

  controller = new AuthController(authService, tokenService);
});

const makeUserPayload = () => ({
  id: '1',
  name: 'John Doe',
  email: 'john@example.com',
  createdAt: new Date('2024-01-01T00:00:00Z'),
  updatedAt: new Date('2024-01-01T00:00:00Z'),
});

it('registers a user successfully', async () => {
  const res = mockResponse();
  const req = { body: { name: 'John', email: 'john@example.com', password: 'secret123' } } as Request;
  authService.register.mockResolvedValue({ user: makeUserPayload(), accessToken: 'a', refreshToken: 'b' });

  await controller.register(req, res);

  expect(res.status).toHaveBeenCalledWith(201);
  expect(res.json).toHaveBeenCalledWith({ user: makeUserPayload(), accessToken: 'a', refreshToken: 'b' });
});

  it('returns 400 when service rejects registration with non-credential error', async () => {
    const res = mockResponse();
    const req = { body: { name: 'John', email: 'john@example.com', password: 'secret123' } } as Request;
    authService.register.mockRejectedValue(new Error('Email already registered'));

    await controller.register(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: 'Email already registered' });
  });

  it('returns 400 on invalid register payload', async () => {
    const res = mockResponse();
    const req = { body: { email: 'invalid' } } as Request;

    await controller.register(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

it('logs in and returns tokens', async () => {
  const res = mockResponse();
  const req = { body: { email: 'john@example.com', password: 'secret123' } } as Request;
  authService.login.mockResolvedValue({ user: makeUserPayload(), accessToken: 'a', refreshToken: 'b' });

  await controller.login(req, res);

  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.json).toHaveBeenCalledWith({ user: makeUserPayload(), accessToken: 'a', refreshToken: 'b' });
});

  it('returns 401 when login fails due to credentials', async () => {
    const res = mockResponse();
    const req = { body: { email: 'john@example.com', password: 'wrongpw' } } as Request;
    authService.login.mockRejectedValue(new Error('Invalid credentials'));

    await controller.login(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: 'Invalid credentials' });
  });

it('refreshes tokens successfully', async () => {
  const res = mockResponse();
  const req = { body: { refreshToken: 'token' } } as Request;
  authService.refresh.mockResolvedValue({ user: makeUserPayload(), accessToken: 'x', refreshToken: 'y' });

  await controller.refresh(req, res);

  expect(res.status).toHaveBeenCalledWith(200);
});

  it('returns 400 on invalid refresh payload', async () => {
    const res = mockResponse();
    const req = { body: {} } as Request;

    await controller.refresh(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('logs out and returns 204', async () => {
    const res = mockResponse();
    const req = { body: { refreshToken: 'token' } } as Request;

    await controller.logout(req, res);

    expect(authService.logout).toHaveBeenCalledWith('token');
    expect(res.status).toHaveBeenCalledWith(204);
    expect(res.send).toHaveBeenCalled();
  });

  it('returns 401 when Authorization header missing', async () => {
    const res = mockResponse();
    const req = { headers: {} } as Request;

    await controller.me(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: 'Missing Authorization header' });
  });

  it('returns 401 when Authorization header is invalid', async () => {
    const res = mockResponse();
    const req = { headers: { authorization: 'Token value' } } as Request;

    await controller.me(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: 'Invalid Authorization header' });
  });

it('returns current user when token is valid', async () => {
  const res = mockResponse();
  const req = { headers: { authorization: 'Bearer token' } } as Request;
  tokenService.verifyAccessToken.mockReturnValue({ sub: 'user-id' } as any);
  authService.getUserProfile.mockResolvedValue(makeUserPayload());

  await controller.me(req, res);

  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.json).toHaveBeenCalledWith({ user: makeUserPayload() });
});

  it('returns 401 when access token is invalid', async () => {
    const res = mockResponse();
    const req = { headers: { authorization: 'Bearer token' } } as Request;
    tokenService.verifyAccessToken.mockImplementation(() => {
      throw new Error('invalid');
    });

    await controller.me(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: 'Invalid or expired token' });
  });
});
