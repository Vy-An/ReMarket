export type UserRole = 'user' | 'admin';

export interface PublicUser {
  id: string;
  full_name: string;
  avatar_url: string;
  area: string;
  bio: string;
  trust_score: number;
  completed_exchanges: number;
  no_show_count: number;
  eco_points: number;
  badge: string;
  is_verified: boolean;
  is_locked: boolean;
  created_at: string;
}

export interface AuthUser extends PublicUser {
  email: string;
  phone: string;
  address: string;
  role: UserRole;
}
