import { authHttp } from './httpClient';
import type { User } from '../utils/types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload extends LoginPayload {
  name: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken?: string;
}

export const authApi = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const { data } = await authHttp.post<AuthResponse>('/auth/login', payload);
    return data;
  },
  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const { data } = await authHttp.post<AuthResponse>('/auth/register', payload);
    return data;
  },
  async me(): Promise<User> {
    const { data } = await authHttp.get<User>('/auth/me');
    return data;
  }
};
