import { apiRequest } from './client';
import type { Meetup } from '../types/exchange';

export interface ProposeMeetupPayload {
  location_name: string;
  area: string;
  scheduled_at: string;
  note?: string;
}

export const meetupApi = {
  async propose(exchangeId: string, payload: ProposeMeetupPayload) {
    return apiRequest<Meetup>(`/exchanges/${encodeURIComponent(exchangeId)}/meetups`, {
      method: 'POST',
      body: payload
    });
  },

  async confirm(meetupId: string) {
    return apiRequest<Meetup>(`/meetups/${encodeURIComponent(meetupId)}/confirm`, {
      method: 'PATCH'
    });
  },

  async cancel(meetupId: string) {
    return apiRequest<Meetup>(`/meetups/${encodeURIComponent(meetupId)}/cancel`, {
      method: 'PATCH'
    });
  },

  async reportNoShow(meetupId: string, reason = '') {
    return apiRequest<Meetup>(`/meetups/${encodeURIComponent(meetupId)}/report-no-show`, {
      method: 'PATCH',
      body: { reason }
    });
  }
};
