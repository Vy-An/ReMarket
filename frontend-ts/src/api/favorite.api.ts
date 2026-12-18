import { apiRequest } from './client';
import type { Listing } from '../types/listing';

export interface FavoritesResponse {
  success: boolean;
  post_ids: string[];
  data: Listing[];
}

export interface ToggleFavoriteResponse {
  success: boolean;
  is_favorited: boolean;
  message?: string;
}

export const favoriteApi = {
  async list(): Promise<FavoritesResponse> {
    const res = await apiRequest<Listing[]>('/favorites', { method: 'GET' });
    return res as unknown as FavoritesResponse;
  },

  async toggle(postId: string): Promise<ToggleFavoriteResponse> {
    const res = await apiRequest<unknown>('/favorites/toggle', {
      method: 'POST',
      body: { post_id: postId }
    });
    return res as unknown as ToggleFavoriteResponse;
  }
};
