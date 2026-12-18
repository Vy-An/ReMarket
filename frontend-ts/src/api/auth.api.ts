import { apiRequest, setToken } from './client';
import type { AuthUser } from '../types/user';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  full_name: string;
  email: string;
  password: string;
  area?: string;
}

export const authApi = {
  async login(payload: LoginPayload) {
    const res = await apiRequest<AuthUser>('/auth/login', { method: 'POST', body: payload });
    if (res.token) setToken(res.token);
    return res;
  },

  async register(payload: RegisterPayload) {
    const res = await apiRequest<AuthUser>('/auth/register', { method: 'POST', body: payload });
    if (res.token) setToken(res.token);
    return res;
  },

  async me() {
    return apiRequest<AuthUser | null>('/auth/me', { method: 'GET' });
  },

  async logout() {
    try {
      await apiRequest<null>('/auth/logout', { method: 'POST' });
    } finally {
      setToken(null);
    }
  }
};
