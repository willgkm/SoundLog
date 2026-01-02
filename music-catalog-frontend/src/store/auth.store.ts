import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authApi, type LoginPayload, type RegisterPayload } from '../api/authApi';
import { tokenStorage } from '../utils/tokenStorage';
import type { User } from '../utils/types';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const accessToken = ref<string | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const isAuthenticated = computed(() => Boolean(accessToken.value));

  function setToken(token: string | null) {
    accessToken.value = token;
    if (token) {
      tokenStorage.save(token);
    } else {
      tokenStorage.clear();
    }
  }

  async function login(credentials: LoginPayload) {
    error.value = null;
    isLoading.value = true;
    try {
      const { accessToken: token } = await authApi.login(credentials);
      setToken(token);
      await fetchMe();
    } catch (err) {
      error.value = 'Não foi possível autenticar. Verifique suas credenciais.';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function register(payload: RegisterPayload) {
    error.value = null;
    isLoading.value = true;
    try {
      const { accessToken: token } = await authApi.register(payload);
      setToken(token);
      await fetchMe();
    } catch (err) {
      error.value = 'Não foi possível criar sua conta.';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchMe() {
    if (!accessToken.value) return;
    const profile = await authApi.me();
    user.value = profile;
  }

  function logout() {
    user.value = null;
    setToken(null);
  }

  function setTokenFromStorage() {
    const token = tokenStorage.get();
    if (token) {
      accessToken.value = token;
    }
  }

  return {
    user,
    accessToken,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
    fetchMe,
    setTokenFromStorage
  };
});
