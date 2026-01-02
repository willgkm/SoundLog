import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useAuthStore } from '@/store/auth.store';
import { authApi } from '@/api/authApi';

vi.mock('@/api/authApi', () => ({
  authApi: {
    login: vi.fn(),
    register: vi.fn(),
    me: vi.fn()
  }
}));

const mockedAuthApi = authApi as unknown as {
  login: ReturnType<typeof vi.fn>;
  register: ReturnType<typeof vi.fn>;
  me: ReturnType<typeof vi.fn>;
};

describe('auth.store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.resetAllMocks();
  });

  it('logs in and stores token/user', async () => {
    mockedAuthApi.login.mockResolvedValue({ accessToken: 'token' });
    mockedAuthApi.me.mockResolvedValue({ id: '1', email: 'user@example.com' });

    const store = useAuthStore();
    await store.login({ email: 'user@example.com', password: 'secret' });

    expect(store.accessToken).toBe('token');
    expect(store.user?.email).toBe('user@example.com');
  });

  it('clears data on logout', () => {
    const store = useAuthStore();
    store.accessToken = 'token' as any;
    store.user = { id: '1', email: 'user@example.com' } as any;

    store.logout();

    expect(store.accessToken).toBeNull();
    expect(store.user).toBeNull();
  });
});
