import { apiRequest } from './client';
import type { AuthUser, PublicUser } from '../types/user';

export interface UpdateProfilePayload {
  full_name?: string;
  phone?: string;
  address?: string;
  area?: string;
  bio?: string;
  avatar_url?: string;
}

export const userApi = {
  async getPublic(id: string) {
    return apiRequest<PublicUser>(`/users/${encodeURIComponent(id)}`, { method: 'GET' });
  },

  async update(id: string, payload: UpdateProfilePayload) {
    return apiRequest<AuthUser>(`/users/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: payload
    });
  },

  async changePassword(id: string, current_password: string, new_password: string) {
    return apiRequest<null>(`/users/${encodeURIComponent(id)}/password`, {
      method: 'PUT',
      body: { current_password, new_password }
    });
  }
};
