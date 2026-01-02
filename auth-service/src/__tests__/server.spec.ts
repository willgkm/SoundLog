describe('server bootstrap', () => {
  afterEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
  });

  it('binds express app to configured port', async () => {
    const listenMock = jest.fn((_port: number, cb: () => void) => {
      cb();
      return { close: jest.fn() } as any;
    });

    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);

    jest.doMock('../app', () => ({ app: { listen: listenMock } }));
    jest.doMock('../config/env', () => ({ env: { PORT: 5555 } }));

    await import('../server');

    expect(listenMock).toHaveBeenCalledWith(5555, expect.any(Function));
    expect(logSpy).toHaveBeenCalledWith('Auth service running on http://localhost:5555');

    logSpy.mockRestore();
  });
});
