import type { TradeType } from './listing';

export type ExchangeStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'cancelled'
  | 'meetup_scheduled'
  | 'owner_confirmed'
  | 'requester_confirmed'
  | 'completed';

export type MeetupStatus =
  | 'proposed'
  | 'confirmed'
  | 'rescheduled'
  | 'cancelled'
  | 'no_show_reported';

export interface ExchangeRequest {
  id: string;
  post_id: string;
  post_title: string;
  post_image: string;
  trade_type: TradeType;
  reference_price: number;
  owner_id: string;
  owner_name: string;
  requester_id: string;
  requester_name: string;
  offered_post_id?: string;
  offered_post_title?: string;
  note: string;
  status: ExchangeStatus;
  owner_confirmed_at?: string | null;
  requester_confirmed_at?: string | null;
  completed_at?: string | null;
  cancel_reason?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Meetup {
  id: string;
  exchange_id: string;
  proposed_by: string;
  proposed_by_name: string;
  location_name: string;
  area: string;
  scheduled_at: string;
  note?: string;
  status: MeetupStatus;
  confirmed_by?: string;
  no_show_reported_by?: string;
  no_show_target_id?: string;
  createdAt?: string;
}

export interface Review {
  id: string;
  exchange_id: string;
  from_user_id: string;
  from_user_name: string;
  to_user_id: string;
  rating: number;
  tags: string[];
  comment: string;
  createdAt?: string;
}

export interface ExchangeDetailBundle {
  exchange: ExchangeRequest;
  meetups: Meetup[];
  reviews: Review[];
}
