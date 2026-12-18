import { apiRequest } from './client';
import type { Category } from '../types/listing';
import type { AuthUser } from '../types/user';

export interface CreateCategoryPayload {
  name: string;
  slug: string;
  co2_quota: number;
  icon?: string;
}

export const adminApi = {
  async listUsers(search = '') {
    return apiRequest<AuthUser[]>('/users', {
      method: 'GET',
      query: { search: search.trim() || undefined }
    });
  },

  async toggleLockUser(id: string) {
    return apiRequest<unknown>(`/users/${encodeURIComponent(id)}/toggle-lock`, {
      method: 'PATCH'
    });
  },

  async createCategory(payload: CreateCategoryPayload) {
    return apiRequest<Category>('/categories', {
      method: 'POST',
      body: payload
    });
  },

  async toggleCategory(id: string) {
    return apiRequest<Category>(`/categories/${encodeURIComponent(id)}/toggle`, {
      method: 'PATCH'
    });
  }
};
