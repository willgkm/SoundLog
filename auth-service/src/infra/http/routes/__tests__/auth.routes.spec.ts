import type { Router } from 'express';

const controllerHandlers = {
  register: jest.fn(),
  login: jest.fn(),
  refresh: jest.fn(),
  logout: jest.fn(),
  me: jest.fn(),
};

const userRepositoryInstance = { kind: 'repo' };
const tokenServiceInstance = { kind: 'token' };
const authServiceInstance = { kind: 'service' };

const UserRepositoryMock = jest.fn(() => userRepositoryInstance);
const TokenServiceMock = jest.fn(() => tokenServiceInstance);
const AuthServiceMock = jest.fn(() => authServiceInstance);
const AuthControllerMock = jest.fn(() => controllerHandlers);

jest.mock('../../../repositories/UserRepository', () => ({ UserRepository: UserRepositoryMock }));
jest.mock('../../../../application/services/TokenService', () => ({ TokenService: TokenServiceMock }));
jest.mock('../../../../application/services/AuthService', () => ({ AuthService: AuthServiceMock }));
jest.mock('../../controllers/AuthController', () => ({ AuthController: AuthControllerMock }));

describe('auth routes wiring', () => {
  let authRoutes: Router;

  beforeAll(async () => {
    ({ authRoutes } = await import('../auth.routes'));
  });

  it('creates dependencies and binds controller handlers to routes', () => {
    expect(UserRepositoryMock).toHaveBeenCalledTimes(1);
    expect(TokenServiceMock).toHaveBeenCalledTimes(1);
    expect(AuthServiceMock).toHaveBeenCalledWith(userRepositoryInstance, tokenServiceInstance);
    expect(AuthControllerMock).toHaveBeenCalledWith(authServiceInstance, tokenServiceInstance);

    const stack = authRoutes.stack.filter((layer) => layer.route);
    const paths = stack.map((layer) => layer.route?.path);
    expect(paths).toEqual(['/register', '/login', '/refresh', '/logout', '/me']);

    const findHandler = (path: string) => stack.find((layer) => layer.route?.path === path)?.route?.stack[0].handle;
    expect(findHandler('/register')).toBe(controllerHandlers.register);
    expect(findHandler('/login')).toBe(controllerHandlers.login);
    expect(findHandler('/refresh')).toBe(controllerHandlers.refresh);
    expect(findHandler('/logout')).toBe(controllerHandlers.logout);
    expect(findHandler('/me')).toBe(controllerHandlers.me);
  });
});
