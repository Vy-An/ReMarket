export interface ChatMessage {
  sender_id: string;
  sender_name: string;
  content: string;
  time: string;
}

export interface Conversation {
  id: string;
  post_id: string;
  post_title: string;
  post_image: string;
  post_price: number;
  buyer_id: string;
  buyer_name: string;
  seller_id: string;
  seller_name: string;
  messages: ChatMessage[];
}

export type ReportViolationType =
  | 'no_show'
  | 'scam_deposit'
  | 'wrong_condition'
  | 'prohibited_item'
  | 'spam'
  | 'rules';

export interface Report {
  id: string;
  target_id: string;
  target_title: string;
  target_seller: string;
  reported_by: string;
  violation_type: ReportViolationType;
  reason: string;
  severity: 'low' | 'medium' | 'high';
  status: 'pending' | 'dismissed' | 'resolved';
  created_at: string;
}
