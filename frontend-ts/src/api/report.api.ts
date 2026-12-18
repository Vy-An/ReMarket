import { apiRequest } from './client';
import type { Report, ReportViolationType } from '../types/message';

export interface CreateReportPayload {
  target_id: string;
  target_title: string;
  target_seller: string;
  violation_type: ReportViolationType;
  reason: string;
  severity?: 'low' | 'medium' | 'high';
}

export const reportApi = {
  async create(payload: CreateReportPayload) {
    return apiRequest<Report>('/reports', { method: 'POST', body: payload });
  },

  async list(status = 'all', violationType = 'all') {
    return apiRequest<Report[]>('/reports', {
      method: 'GET',
      query: {
        status: status === 'all' ? undefined : status,
        violation_type: violationType === 'all' ? undefined : violationType
      }
    });
  },

  async dismiss(id: string) {
    return apiRequest<Report>(`/reports/${encodeURIComponent(id)}/dismiss`, { method: 'PATCH' });
  },

  async hidePost(id: string, targetId?: string) {
    return apiRequest<unknown>(`/reports/${encodeURIComponent(id)}/hide-post`, {
      method: 'PATCH',
      body: targetId ? { target_id: targetId } : {}
    });
  },

  async lockPost(id: string, targetId?: string) {
    return apiRequest<Report>(`/reports/${encodeURIComponent(id)}/lock-post`, {
      method: 'PATCH',
      body: targetId ? { target_id: targetId } : {}
    });
  }
};
