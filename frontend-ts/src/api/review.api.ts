import { apiRequest } from './client';
import type { Review } from '../types/exchange';

export interface CreateReviewPayload {
  rating: number;
  tags: string[];
  comment: string;
}

export const reviewApi = {
  async listByUser(userId: string) {
    return apiRequest<Review[]>(`/users/${encodeURIComponent(userId)}/reviews`, { method: 'GET' });
  },

  async create(exchangeId: string, payload: CreateReviewPayload) {
    return apiRequest<Review>(`/exchanges/${encodeURIComponent(exchangeId)}/reviews`, {
      method: 'POST',
      body: payload
    });
  }
};
