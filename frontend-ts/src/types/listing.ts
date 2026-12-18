export type TradeType = 'give' | 'trade' | 'sell';

export type ConditionGrade = 'like_new' | 'very_good' | 'good';

export type ListingStatus =
  | 'active'
  | 'pending'
  | 'reserved'
  | 'exchanged'
  | 'rejected'
  | 'hidden'
  | 'sold';

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  co2_quota: number;
  status: 'active' | 'hidden';
}

export interface Listing {
  id: string;
  seller_id: string;
  seller_name: string;
  seller_avatar: string;
  title: string;
  slug: string;
  category: string;
  category_name: string;
  trade_type: TradeType;
  price: number;
  reference_price: number;
  original_price: number;
  trade_wish: string;
  condition: string;
  condition_grade: ConditionGrade;
  condition_note: string;
  area: string;
  location: string;
  meetup_spots: string[];
  quantity: number;
  description: string;
  image: string;
  images: string[];
  status: ListingStatus;
  views: number;
  likes: number;
  exchanges_count: number;
  co2_saved: number;
  created_at: string;
  reject_reason?: string;
}

export interface ListingFilterParams {
  category?: string;
  trade_type?: TradeType | 'all';
  condition_grade?: ConditionGrade | 'all';
  area?: string;
  search?: string;
  seller_id?: string;
  status?: string;
  limit?: number;
  page?: number;
}
