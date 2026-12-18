import { apiRequest } from './client';
import type {
  Category,
  ConditionGrade,
  Listing,
  ListingFilterParams,
  ListingStatus,
  TradeType
} from '../types/listing';

export interface SaveListingPayload {
  title: string;
  category: string;
  category_name?: string;
  trade_type: TradeType;
  reference_price?: number;
  trade_wish?: string;
  condition: string;
  condition_grade: ConditionGrade;
  condition_note?: string;
  area: string;
  meetup_spots: string[];
  quantity: number;
  description: string;
  image: string;
  images: string[];
}

export const listingApi = {
  async list(params: ListingFilterParams = {}) {
    return apiRequest<Listing[]>('/posts', {
      method: 'GET',
      query: {
        category: params.category,
        trade_type: params.trade_type,
        condition_grade: params.condition_grade,
        area: params.area,
        search: params.search,
        seller_id: params.seller_id,
        status: params.status,
        limit: params.limit,
        page: params.page
      }
    });
  },

  async detail(id: string) {
    return apiRequest<Listing>(`/posts/${encodeURIComponent(id)}`, { method: 'GET' });
  },

  async create(payload: SaveListingPayload) {
    return apiRequest<Listing>('/posts', { method: 'POST', body: payload });
  },

  async update(id: string, payload: Partial<SaveListingPayload>) {
    return apiRequest<Listing>(`/posts/${encodeURIComponent(id)}`, { method: 'PUT', body: payload });
  },

  async updateStatus(id: string, status: ListingStatus) {
    return apiRequest<Listing>(`/posts/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { status }
    });
  },

  async remove(id: string) {
    return apiRequest<null>(`/posts/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },

  async categories() {
    return apiRequest<Category[]>('/categories', { method: 'GET' });
  }
};
