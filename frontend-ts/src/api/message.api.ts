import { apiRequest } from './client';
import type { Conversation } from '../types/message';

export const messageApi = {
  async list() {
    return apiRequest<Conversation[]>('/conversations', { method: 'GET' });
  },

  async getOrCreate(postId: string) {
    return apiRequest<Conversation>('/conversations', {
      method: 'POST',
      body: { post_id: postId }
    });
  },

  async send(conversationId: string, content: string) {
    return apiRequest<Conversation>(`/conversations/${encodeURIComponent(conversationId)}/messages`, {
      method: 'POST',
      body: { content }
    });
  }
};
