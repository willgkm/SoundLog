const TOKEN_KEY = 'music_catalog_access_token';

const isBrowser = typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

export const tokenStorage = {
  save(token: string) {
    if (!isBrowser) return;
    window.localStorage.setItem(TOKEN_KEY, token);
  },
  get(): string | null {
    if (!isBrowser) return null;
    return window.localStorage.getItem(TOKEN_KEY);
  },
  clear() {
    if (!isBrowser) return;
    window.localStorage.removeItem(TOKEN_KEY);
  }
};
