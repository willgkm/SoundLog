import axios from 'axios';
import { tokenStorage } from '../utils/tokenStorage';

const authHttp = axios.create({
  baseURL: import.meta.env.VITE_AUTH_API_URL
});

const backendHttp = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_API_URL
});

backendHttp.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

backendHttp.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      tokenStorage.clear();
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export { authHttp, backendHttp };
