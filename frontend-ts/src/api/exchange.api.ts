import { apiRequest } from './client';
import type { ExchangeDetailBundle, ExchangeRequest } from '../types/exchange';

export interface CreateExchangePayload {
  post_id: string;
  offered_post_id?: string;
  note?: string;
}

export const exchangeApi = {
  async list(role: 'all' | 'incoming' | 'outgoing' = 'all', status = 'all') {
    return apiRequest<ExchangeRequest[]>('/exchanges', {
      method: 'GET',
      query: { role: role === 'all' ? undefined : role, status: status === 'all' ? undefined : status }
    });
  },

  async detail(id: string) {
    return apiRequest<ExchangeDetailBundle>(`/exchanges/${encodeURIComponent(id)}`, { method: 'GET' });
  },

  async create(payload: CreateExchangePayload) {
    return apiRequest<ExchangeRequest>('/exchanges', { method: 'POST', body: payload });
  },

  async accept(id: string) {
    return apiRequest<ExchangeRequest>(`/exchanges/${encodeURIComponent(id)}/accept`, { method: 'PATCH' });
  },

  async reject(id: string, reason = '') {
    return apiRequest<ExchangeRequest>(`/exchanges/${encodeURIComponent(id)}/reject`, {
      method: 'PATCH',
      body: { reason }
    });
  },

  async cancel(id: string, reason = '') {
    return apiRequest<ExchangeRequest>(`/exchanges/${encodeURIComponent(id)}/cancel`, {
      method: 'PATCH',
      body: { reason }
    });
  },

  async confirmHandover(id: string) {
    return apiRequest<ExchangeRequest>(`/exchanges/${encodeURIComponent(id)}/confirm-handover`, {
      method: 'PATCH'
    });
  }
};
